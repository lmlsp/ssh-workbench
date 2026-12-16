"""State updates must be independent of stalled PTY transfer writes."""
import os
import threading
import unittest

from file_transfer import FileTransfer
from terminal import Terminal as SSHTerminal


class TransferDisconnectTests(unittest.TestCase):
    def test_terminal_close_and_poll_do_not_wait_for_upload_writer(self):
        entered=threading.Event()
        unblock=threading.Event()
        closed=threading.Event()

        class Terminal:
            id='synthetic'
            endpoint={'name':'Synthetic'}
            context={'user':'fixture'}

            def write(self, _):
                entered.set()
                unblock.wait(4)

        job=FileTransfer(Terminal(),{'mode':'upload','directory':'/fixture','size':4})
        upload=threading.Thread(target=lambda:job.send(b'D',b'test'))
        close=threading.Thread(target=lambda:(job.terminal_returned('terminal disconnected'),closed.set()))
        upload.start()
        try:
            self.assertTrue(entered.wait(1))
            close.start()
            self.assertTrue(closed.wait(1),'closure blocked on an in-flight PTY write')
            self.assertTrue(job.released.is_set())
            snapshot=job.public()
            self.assertEqual(snapshot['status'],'failed')
            self.assertEqual(snapshot['error'],'terminal disconnected')
            self.assertTrue(upload.is_alive(),'the fixture write must still be stalled')
        finally:
            unblock.set()
            upload.join(4)
            if close.ident is not None:
                close.join(4)

    def test_backpressured_write_stops_when_terminal_closes(self):
        reader,writer=os.pipe()
        os.set_blocking(writer,False)
        while True:
            try:
                os.write(writer,b'p'*4096)
            except BlockingIOError:
                break
        terminal=SSHTerminal.__new__(SSHTerminal)
        terminal.fd=writer
        terminal.closed=False
        terminal.transport_closed=threading.Event()
        terminal.fd_lock=threading.Lock()
        finished=threading.Event()
        errors=[]
        def blocked_write():
            try:
                terminal.write(b'data')
            except Exception as exc:
                errors.append(exc)
            finally:
                finished.set()
        thread=threading.Thread(target=blocked_write)
        thread.start()
        try:
            self.assertFalse(finished.wait(.05))
            terminal.transport_closed.set()
            self.assertTrue(finished.wait(1),'a closed terminal must interrupt backpressured output')
            self.assertIsInstance(errors[0],ValueError)
        finally:
            os.close(reader)
            thread.join(2)
            os.close(writer)

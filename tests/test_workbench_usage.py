"""No controller, login, network, subprocess or SSH. Only throwaway SQLite files."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import logging
import sqlite3
import stat
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from workbench_usage import UsageCounts


class TestUsage(unittest.TestCase):
    def setUp(self):
        root = tempfile.TemporaryDirectory()
        self.addCleanup(root.cleanup)
        self.path = Path(root.name) / 'usage.sqlite3'
        self.idx = UsageCounts(self.path)
        self.catalog = {'commands': [
            {'id': 'one', 'connection': 'a', 'name': 'same'},
            {'id': 'two', 'connection': 'a', 'name': 'same'},
            {'id': 'one', 'connection': 'b', 'name': 'same'},
        ], 'flows': [{'id': 'one', 'connection': 'a', 'name': 'same'}]}

    def read(self):
        model = UsageCounts(self.path).annotate(self.catalog)
        return [item['acceptedCount'] for name in ['commands','flows'] for item in model[name]]

    def test_first_use_and_no_historical_guess(self):
        self.assertEqual(self.read(), [0,0,0,0])
        self.assertNotIn('acceptedCount', self.catalog['commands'][0])
        self.assertEqual(stat.S_IMODE(self.path.stat().st_mode), 0o600)

    def test_names_are_not_keys(self):
        self.assertEqual(self.idx.accepted('r1','command','a','one'),1)
        self.catalog['commands'][0]['name']='renamed'
        self.assertEqual(self.read(), [1,0,0,0])
        self.idx.accepted('r2','flow','a','one')
        self.idx.accepted('r3','flow','a','one')
        self.assertEqual(self.read(), [1,0,0,2])
        self.catalog['commands'][0]['id']='new'
        self.assertEqual(self.read(), [0,0,0,2])

    def test_retry_duplicates_and_restart(self):
        for unused in range(4):
            self.assertEqual(UsageCounts(self.path).accepted('r1','flow','a','one'),1)
        self.idx.accepted('r1','command','b','one')
        self.assertEqual(self.read(), [0,0,0,1])

    def test_concurrent_accepts(self):
        def enroll(i):
            return UsageCounts(self.path).accepted('run-'+str(i%15),'command','a','two')
        with ThreadPoolExecutor(max_workers=6) as pool:
            self.assertTrue(all(pool.map(enroll, range(70))))
        self.assertEqual(self.read(), [0,15,0,0])

    def test_no_payload_stored(self):
        self.idx.accepted('private-run-reference','flow','a','one')
        data=self.path.read_bytes()
        self.assertNotIn(b'private-run-reference', data)
        self.assertNotIn(b'same', data)
        db=sqlite3.connect(self.path)
        self.addCleanup(db.close)
        self.assertEqual(db.execute('SELECT count(*) FROM accepted').fetchone()[0],1)
        self.assertEqual({r[1] for r in db.execute('PRAGMA table_info(totals)')},
                         {'item_id','connection_id','kind','uses'})

    def test_bad_inputs_and_optional_storage(self):
        for args in [('','flow','a','one'),('x','preview','a','one'),('x','command','','one')]:
            self.assertIsNone(self.idx.accepted(*args))
        self.assertEqual(self.read(),[0,0,0,0])
        blocked=UsageCounts(self.path / 'not-a-directory')
        with self.assertLogs(level='WARNING'):
            self.assertIsNone(blocked.accepted('r1','command','a','one'))
            self.assertFalse(blocked.annotate(self.catalog)['usageAvailable'])



class TestAcceptanceBoundary(unittest.TestCase):
    """Exercise just the handler function with inert, in-memory collaborators.

    Loading workbench as a module would initialize the user's storage and
    authentication. Copy only the one function AST, never any module setup.
    """
    def setUp(self):
        import ast
        import threading
        from types import SimpleNamespace
        from unittest.mock import Mock
        source = Path(__file__).resolve().parents[1] / 'workbench.py'
        tree = ast.parse(source.read_text(encoding='utf-8'))
        fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'execute_on_terminal')
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / 'index.sqlite3'
        self.idx = UsageCounts(self.path)
        self.endpoint = {'name':'demo','id':'fixture-account','host':'offline.invalid','port':22,'user':'fixture'}
        self.item = {'id':'fixture-item','connection':'fixture-account'}
        self.catalog = {'commands':[self.item]}
        self.plan = Mock(return_value=('example', self.endpoint, [{'name':'sample'}], None))
        self.panel = SimpleNamespace(id='demo', closed=False, run=None, ready=True, context={},
                                     endpoint=dict(self.endpoint), condition=threading.RLock())
        self.panel.begin = Mock(side_effect=lambda *args: setattr(self.panel, 'run', {'id':'receipt-id', 'phase':'done'}))
        self.args = dict(terminal='demo', id='fixture-item', kind='command')
        self.ns = dict(TERM_LOCK=threading.RLock(), TERMS={'demo':self.panel}, ACTIVE={'running'},
                       STORE=SimpleNamespace(plan=self.plan), USAGE=self.idx, logging=logging)
        exec(compile(ast.Module(body=[fn], type_ignores=[]), str(source), 'exec'), self.ns)
        self.accept = self.ns['execute_on_terminal']

    def count(self):
        return self.idx.annotate(self.catalog)['commands'][0]['acceptedCount']

    def test_rejected_or_failed_start_does_not_count(self):
        self.panel.ready = False
        with self.assertRaises(ValueError):
            self.accept(self.args)
        self.panel.ready = True
        self.panel.endpoint['user'] = 'not-this-account'
        with self.assertRaises(ValueError):
            self.accept(self.args)
        self.panel.begin.assert_not_called()
        self.panel.endpoint = self.endpoint
        self.panel.begin.side_effect = ValueError('fixture rejection')
        with self.assertRaises(ValueError):
            self.accept(self.args)
        self.assertEqual(self.count(), 0)

    def test_result_bound_to_accepted_run(self):
        result = self.accept(self.args)
        self.assertEqual(result, {'id':'demo','runId':'receipt-id','acceptedCount':1})
        self.panel.begin.assert_called_once()
        self.assertEqual(self.count(), 1)
        self.assertEqual(self.idx.accepted(result['runId'],'command','fixture-account','fixture-item'),1)
        self.assertEqual(self.count(), 1)
        self.panel.begin.assert_called_once()

    def test_storage_failure_never_replays_accepted_action(self):
        self.ns['USAGE'] = UsageCounts(self.path / 'unavailable')
        with self.assertLogs(level='WARNING'):
            result = self.accept(self.args)
        self.assertEqual(result, {'id':'demo','runId':'receipt-id','acceptedCount':None})
        self.panel.begin.assert_called_once()
        self.assertEqual(self.count(), 0)

    def test_missing_or_unchanged_receipt_is_never_inferred(self):
        self.panel.begin.side_effect = None
        self.assertEqual(self.accept(self.args), {'id':'demo'})
        self.panel.run = {'id':'previous-run', 'phase':'succeeded'}
        self.assertEqual(self.accept(self.args), {'id':'demo'})
        self.assertEqual(self.count(), 0)

    def test_receipt_recorded_only_after_both_locks_are_released(self):
        from threading import Lock
        from unittest.mock import Mock
        outer = self.ns['TERM_LOCK'] = Lock()
        inner = self.panel.condition = Lock()
        history = []

        def begin(*unused):
            history.append(('begin', outer.locked(), inner.locked()))
            self.panel.run = {'id': 'sample-receipt', 'phase': 'done'}

        def record(*args):
            history.append(('record', outer.locked(), inner.locked()))
            return self.idx.accepted(*args)

        self.panel.begin.side_effect = begin
        self.ns['USAGE'] = Mock(accepted=record)
        self.assertEqual(self.accept(self.args)['acceptedCount'], 1)
        self.assertEqual(history, [('begin', True, True), ('record', False, False)])

    def test_flow_counts_once_not_per_step(self):
        self.plan.return_value = ('flow', self.endpoint, [{'name':'a'}, {'name':'b'}], None)
        self.assertEqual(self.accept(dict(self.args, kind='flow'))['acceptedCount'], 1)
        self.assertEqual(self.count(), 0)
        self.assertEqual(self.idx.annotate({'flows':[self.item]})['flows'][0]['acceptedCount'], 1)

    def test_unexpected_bookkeeping_error_is_not_a_launch_error(self):
        from unittest.mock import Mock
        usage = self.ns['USAGE'] = Mock()
        usage.accepted.side_effect = RuntimeError('offline fixture')
        with self.assertLogs(level='WARNING'):
            result = self.accept(self.args)
        self.assertEqual(result, {'id':'demo','runId':'receipt-id','acceptedCount':None})
        self.panel.begin.assert_called_once()
        usage.accepted.assert_called_once()


if __name__ == '__main__':
    unittest.main()

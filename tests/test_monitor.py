import unittest
from unittest.mock import patch

import monitor
from monitor import parse_probe


class MonitorParserTests(unittest.TestCase):
    def test_parses_host_metrics_and_rates(self):
        output = '\n'.join([
            'cpu\t100\t70\t120\t80',
            'network\t1000\t2000\t1400\t2600',
            'diskio\t10\t20\t12\t23',
            'memory\t500\t1000',
            'swap\t0\t0',
            'load\t0.10\t0.20\t0.30',
            'uptime\t3600',
            'cores\t4',
            'kernel\t6.8.0-test',
            'os\tUbuntu 24.04 LTS',
            'processes\t123',
            'tcp\t42',
            'disk\t/\t50\t100\t50',
            'disk\t/data\t90\t100\t90',
        ])
        result = parse_probe(output, sampled_at='2026-11-26T16:00:00+08:00')
        self.assertEqual(result['status'], 'online')
        self.assertEqual(result['cpuPercent'], 50)
        self.assertEqual(result['cpuCores'], 4)
        self.assertEqual(result['memoryPercent'], 50)
        self.assertEqual(result['swapPercent'], 0)
        self.assertEqual(result['load'], [0.1, 0.2, 0.3])
        self.assertEqual(result['networkRxRate'], 1000)
        self.assertEqual(result['networkTxRate'], 1500)
        self.assertEqual(result['diskReadRate'], 2560)
        self.assertEqual(result['diskWriteRate'], 3840)
        self.assertEqual(result['disks'][1]['mount'], '/data')
        self.assertEqual(result['uptimeSeconds'], 3600)
        self.assertEqual(result['os'], 'Ubuntu 24.04 LTS')
        self.assertEqual(result['tcpConnections'], 42)

    def test_rejects_incomplete_probe_output(self):
        with self.assertRaisesRegex(ValueError, '监控数据不完整'):
            parse_probe('cpu\t1\t1\t2\t2')

    def test_handles_zero_memory_and_cpu_deltas(self):
        output = '\n'.join([
            'cpu\t10\t10\t10\t10', 'network\t10\t10\t10\t10', 'diskio\t10\t10\t10\t10',
            'memory\t0\t0', 'swap\t0\t0', 'load\t0\t0\t0', 'uptime\t0', 'cores\t1',
            'kernel\tk', 'os\tLinux', 'processes\t0', 'tcp\t0',
        ])
        result = parse_probe(output)
        self.assertEqual(result['cpuPercent'], 0)
        self.assertEqual(result['memoryPercent'], 0)
        self.assertEqual(result['swapPercent'], 0)


class MonitorSnapshotTests(unittest.TestCase):
    def test_nested_connections_are_reported_without_direct_ssh_probe(self):
        class Store:
            def current(self):
                return {
                    'servers': [
                        {'id': 'direct', 'name': 'App', 'host': 'app.example', 'port': 22, 'connections': ['app-login']},
                        {'id': 'nested', 'name': 'Jump target', 'host': 'db.example', 'port': 22,
                         'kind': 'nested', 'connections': ['nested-login']},
                    ],
                    'connections': [
                        {'id': 'app-login', 'server': 'direct', 'user': 'deploy', 'passwordSet': False},
                        {'id': 'nested-login', 'server': 'nested', 'user': 'db', 'kind': 'nested'},
                    ],
                }

            def login_connection(self, identifier):
                return ({'id': identifier, 'user': 'deploy', 'host': 'app.example', 'port': 22}, None)

        with patch.dict(monitor._CACHE, {}, clear=True), patch.object(
            monitor, '_collect_server', return_value={'id': 'direct', 'name': 'App', 'host': 'app.example',
                                                      'port': 22, 'status': 'online'}
        ) as collect:
            result = monitor.snapshot(Store(), manual={'direct'})
        self.assertEqual([item['status'] for item in result['servers']], ['online', 'idle'])
        self.assertEqual(result['servers'][1]['kind'],'nested')
        self.assertFalse(result['servers'][1]['connected'])
        collect.assert_called_once()


if __name__ == '__main__':
    unittest.main()


class MonitorFailureTests(unittest.TestCase):
    def test_failure_classification_uses_remote_start_marker(self):
        ssh = {'host':'app.example','user':'deploy','port':22}
        cases = [
            ('', 'deploy@app.example: Permission denied (publickey,password).', False, 'authentication_error'),
            ('', 'Host key verification failed.', False, 'host_key_error'),
            ('', 'Connection refused', False, 'connection_error'),
            ('', '', True, 'connection_error'),
            (monitor.PROBE_STARTED, '/proc/stat: Permission denied', False, 'collection_error'),
            (monitor.PROBE_STARTED, '', True, 'collection_error'),
        ]
        for stdout, stderr, timeout, expected in cases:
            with self.subTest(expected=expected, stdout=stdout):
                error = monitor.probe_failure(ssh, stdout, stderr, timeout)
                self.assertEqual(error.status, expected)
                self.assertNotIn('app.example', str(error))

    def test_failure_preserves_last_success_without_publishing_new_sample(self):
        from unittest.mock import Mock
        store = Mock()
        connection = {'id':'login','user':'deploy'}
        store.current.return_value = {
            'servers':[{'id':'test','name':'App','host':'app.example','port':22,'connections':['login']}],
            'connections':[connection],
        }
        successful = {'id':'test','connection':'login','status':'online','sampledAt':'2026-12-01T12:00:00+08:00'}
        failed = {'id':'test','connection':'login','status':'authentication_error','checkedAt':'2026-12-01T12:01:00+08:00','error':'认证失败'}
        with patch.dict(monitor._CACHE, {}, clear=True), patch.object(monitor, 'CACHE_TTL', 0), patch.object(
                monitor, '_collect_server', side_effect=[successful, dict(failed), dict(failed)]):
            for _ in range(3):
                result=monitor.snapshot(store, manual={item['id'] for item in store.current()['servers']})['servers'][0]
            self.assertEqual(result['lastSampledAt'], successful['sampledAt'])
            self.assertNotIn('sampledAt',result)
            self.assertEqual(result['status'],'authentication_error')

    def test_remote_stderr_does_not_escape_in_api_response(self):
        from unittest.mock import Mock
        import subprocess
        connection={'id':'login','host':'app.example','port':22,'user':'deploy'}
        store=Mock()
        store.login_connection.return_value=(connection,None)
        result=subprocess.CompletedProcess([],255,stdout='',stderr='Permission denied (publickey). PRIVATE_OUTPUT')
        with patch.object(monitor.subprocess, 'run',return_value=result):
            response=monitor._collect_server(store,{'id':'app'},connection)
        self.assertEqual(response['status'],'authentication_error')
        self.assertNotIn('PRIVATE_OUTPUT',str(response))
        self.assertNotIn('sampledAt',response)
        self.assertIn('checkedAt',response)

    def test_prefers_ssh_key_connection_and_falls_back_on_auth_failure(self):
        from unittest.mock import Mock
        store = Mock()
        store.current.return_value = {
            'servers': [{'id': 'srv', 'name': 'App', 'host': 'app.example', 'port': 22, 'connections': ['pwd', 'key']}],
            'connections': [
                {'id': 'pwd', 'server': 'srv', 'user': 'root', 'passwordSet': True},
                {'id': 'key', 'server': 'srv', 'user': 'deploy', 'passwordSet': False},
            ],
        }
        seen = []

        def fake_collect(_store, base, connection):
            seen.append(connection['id'])
            if connection['id'] == 'key':
                return {**base, 'connection': 'key', 'user': 'deploy', 'status': 'authentication_error', 'error': 'auth'}
            return {**base, 'connection': 'pwd', 'user': 'root', 'status': 'online', 'sampledAt': '2026-12-01T12:00:00+08:00'}

        monitor.invalidate()
        with patch.object(monitor, '_collect_server', side_effect=fake_collect):
            result = monitor.snapshot(store, manual={item['id'] for item in store.current()['servers']})['servers'][0]
        self.assertEqual(seen, ['key', 'pwd'])
        self.assertEqual(result['status'], 'online')
        self.assertEqual(result['connection'], 'pwd')

    def test_inflight_deduplication_and_cache_invalidation(self):
        import threading
        from unittest.mock import Mock
        store = Mock()
        store.current.return_value = {
            'servers': [{'id': 'srv', 'name': 'App', 'host': 'app.example', 'port': 22, 'connections': ['key']}],
            'connections': [{'id': 'key', 'server': 'srv', 'user': 'deploy', 'passwordSet': False}],
        }
        started = threading.Event()
        release = threading.Event()
        calls = []

        def slow_collect(_store, base, connection):
            calls.append(connection['id'])
            started.set()
            release.wait(timeout=3)
            return {**base, 'connection': 'key', 'user': 'deploy', 'status': 'online', 'sampledAt': '2026-12-01T12:00:00+08:00'}

        monitor.invalidate()
        results = []
        with patch.object(monitor, '_collect_server', side_effect=slow_collect):
            t1 = threading.Thread(target=lambda: results.append(monitor.snapshot(store, manual={item['id'] for item in store.current()['servers']})['servers'][0]))
            t2 = threading.Thread(target=lambda: results.append(monitor.snapshot(store, manual={item['id'] for item in store.current()['servers']})['servers'][0]))
            t1.start()
            self.assertTrue(started.wait(timeout=3))
            t2.start()
            release.set()
            t1.join(timeout=3)
            t2.join(timeout=3)
            self.assertEqual(len(calls), 1)
            self.assertEqual(len(results), 2)
            # Invalidation forces a fresh probe on the next snapshot.
            monitor.invalidate('srv')
            monitor.snapshot(store, manual={'srv'})
            self.assertEqual(len(calls), 2)

    def test_local_probe_executes_and_sanitizes_env(self):
        with patch.dict(monitor.os.environ, {'WORKBENCH_SECRET_TEST': 'should-not-leak'}):
            env = monitor._local_env()
        self.assertNotIn('WORKBENCH_SECRET_TEST', env)
        self.assertEqual(env['LC_ALL'], 'C')
        metrics = monitor._run_probe({'id': 'builtin-local', 'kind': 'local', 'user': 'local'}, None)
        self.assertEqual(metrics['status'], 'online')
        self.assertGreaterEqual(metrics['cpuCores'], 1)
        self.assertGreater(metrics['memoryTotal'], 0)


class ProgressiveMonitorTests(unittest.TestCase):
    def test_fast_server_is_returned_while_slow_server_is_pending(self):
        import threading
        import time
        from unittest.mock import Mock
        store=Mock()
        store.current.return_value={
            'servers':[{'id':name,'name':name,'host':name+'.example','port':22,'connections':[name]} for name in ('slow','fast')],
            'connections':[{'id':name,'user':'deploy'} for name in ('slow','fast')],
        }
        release=threading.Event()
        started=threading.Event()
        calls=[]

        def collect(_store, base, connection):
            calls.append(base['id'])
            if base['id']=='slow':
                started.set()
                release.wait(3)
            return {**base,'connection':connection['id'],'status':'online','sampledAt':'2026-12-01T12:00:00+08:00'}

        monitor.invalidate()
        with patch.object(monitor,'_collect_server',side_effect=collect), patch.object(monitor,'CACHE_TTL',0):
            try:
                start=time.monotonic()
                initial=monitor.snapshot(store,wait=False,manual={'slow','fast'})
                self.assertLess(time.monotonic()-start,0.5)
                self.assertTrue(started.wait(1))
                self.assertEqual([row['id'] for row in initial['servers']],['slow','fast'])
                self.assertEqual(initial['servers'][0]['status'],'loading')
                self.assertTrue(initial['refreshing'])
                with monitor._CACHE_LOCK:
                    fast=monitor._INFLIGHT.get('fast')
                if fast:
                    fast[1].result(timeout=1)
                progress=monitor.snapshot(store,wait=False,refresh=False)
                self.assertEqual(progress['servers'][1]['status'],'online')
                self.assertTrue(progress['servers'][0]['refreshing'])
                self.assertFalse(release.is_set())
                self.assertEqual(calls.count('fast'),1)
                self.assertEqual(calls.count('slow'),1)
                with monitor._CACHE_LOCK:
                    slow=monitor._INFLIGHT['slow'][1]
                release.set()
                slow.result(timeout=1)
                complete=monitor.snapshot(store,wait=False,refresh=False)
                self.assertFalse(complete['refreshing'])
                self.assertEqual([row['status'] for row in complete['servers']],['online','online'])
                self.assertEqual(len(calls),2)
            finally:
                release.set()
                with monitor._CACHE_LOCK:
                    pending=[item[1] for item in monitor._INFLIGHT.values()]
                for future in pending:
                    future.result(timeout=4)
                monitor.invalidate()

    def test_refresh_keeps_previous_metrics_without_marking_cache_pending(self):
        import threading
        from unittest.mock import Mock
        store=Mock()
        store.current.return_value={
            'servers':[{'id':'srv','name':'App','host':'app.example','port':22,'connections':['login']}],
            'connections':[{'id':'login','user':'deploy'}],
        }
        old={'id':'srv','connection':'login','status':'online','cpuPercent':12,'sampledAt':'2026-12-01T10:00:00+08:00'}
        release=threading.Event()

        def collect(*_):
            release.wait(3)
            return {**old,'cpuPercent':30}

        monitor.invalidate()
        with patch.dict(monitor._CACHE,{'srv':(0,old)},clear=True), patch.object(monitor,'_collect_server',side_effect=collect):
            try:
                result=monitor.snapshot(store,wait=False,manual={'srv'})
                self.assertEqual(result['servers'][0]['cpuPercent'],12)
                self.assertTrue(result['servers'][0]['refreshing'])
                self.assertNotIn('refreshing',old)
            finally:
                with monitor._CACHE_LOCK:
                    pending=[item[1] for item in monitor._INFLIGHT.values()]
                release.set()
                for future in pending:
                    future.result(timeout=4)
                monitor.invalidate()


class ConnectedMonitoringTests(unittest.TestCase):
    def test_disconnected_servers_are_not_probed_until_explicitly_requested(self):
        from unittest.mock import Mock
        store=Mock()
        store.current.return_value={
            'servers':[{'id':'direct','host':'app.example','name':'App','connections':['login']},
                       {'id':'nested','host':'inner.example','name':'Inner','kind':'nested','connections':['inner']}],
            'connections':[{'id':'login','user':'deploy'},{'id':'inner','kind':'nested','user':'deploy'}],
        }
        monitor.invalidate()
        with patch.object(monitor,'_collect_server',return_value={
                'id':'direct','connection':'login','status':'online','sampledAt':'2026-12-02T10:00:00+08:00'}) as collect:
            idle=monitor.snapshot(store)
            self.assertEqual([item['status'] for item in idle['servers']],['idle','idle'])
            collect.assert_not_called()
            monitor.snapshot(store,manual={'direct'})
            collect.assert_called_once()
            for _ in range(3):
                monitor.snapshot(store)
            collect.assert_called_once()
        monitor.invalidate()

    def test_busy_connected_terminal_is_reported_without_starting_a_probe(self):
        import threading
        from unittest.mock import Mock
        store=Mock()
        store.current.return_value={'servers':[],'connections':[]}
        term=Mock(id='term',closed=False,ready=False,file_transfer=None,run=None,condition=threading.RLock(),
                  endpoint={'id':'inner','kind':'nested','host':'inner.example','port':22,'route':'parent','user':'deploy','name':'Inner'},
                  context={'user':'rc','directory':'/tmp'})
        monitor.invalidate()
        with patch.object(monitor,'_collect_server') as direct, patch.object(monitor,'_collect_terminal') as via:
            result=monitor.snapshot(store,terminals=[term])
        self.assertTrue(result['servers'][0]['connected'])
        self.assertTrue(result['servers'][0]['waiting'])
        direct.assert_not_called()
        via.assert_not_called()
        monitor.invalidate()

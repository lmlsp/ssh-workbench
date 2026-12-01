"""Read lightweight host metrics over the saved SSH connection without touching terminals."""

import atexit
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import math
import os
from pathlib import Path
import pwd
import shutil
import subprocess
import tempfile
import threading
import time

from settings import ROOT
from ssh_login import PasswordTicket
from terminal import ssh_args


POOL = ThreadPoolExecutor(max_workers=8, thread_name_prefix='server-monitor')
CACHE_TTL = 12
_CACHE = {}
_INFLIGHT = {}
_CACHE_LOCK = threading.Lock()
_CONTROL_DIR = None
_CONTROL_GEN = 0
PROBE_STARTED = '__WORKBENCH_MONITOR_STARTED__'

# Keep the remote probe self-contained: Bash and /proc are available on the Linux
# hosts already supported by SSH Workbench. No package installation or sudo needed.
PROBE = r'''set -eu
export LC_ALL=C
cpu_snapshot() { awk '$1=="cpu" {total=0; for(i=2;i<=NF && i<=9;i++) total+=$i; idle=$5+$6; printf "%.0f %.0f\n",total,idle; exit}' /proc/stat; }
net_snapshot() { awk -F '[:[:space:]]+' 'NR>2 {sub(/^[[:space:]]+/,""); if($1!="lo") {rx+=$2; tx+=$10}} END {printf "%.0f %.0f\n",rx+0,tx+0}' /proc/net/dev; }
io_snapshot() {
  for dir in /sys/block/*; do
    [ -r "$dir/stat" ] || continue
    name=${dir##*/}
    case "$name" in loop*|ram*|sr*|zram*|fd*|dm-*|md*) continue ;; esac
    set -- "$dir"/slaves/*
    [ -e "${1:-}" ] && continue
    awk '{printf "%.0f %.0f\n",$3,$7}' "$dir/stat"
  done | awk '{read+=$1; write+=$2} END {printf "%.0f %.0f\n",read+0,write+0}'
}
read -r CPU0_TOTAL CPU0_IDLE <<< "$(cpu_snapshot)"
read -r NET0_RX NET0_TX <<< "$(net_snapshot)"
read -r IO0_READ IO0_WRITE <<< "$(io_snapshot)"
sleep 0.4
read -r CPU1_TOTAL CPU1_IDLE <<< "$(cpu_snapshot)"
read -r NET1_RX NET1_TX <<< "$(net_snapshot)"
read -r IO1_READ IO1_WRITE <<< "$(io_snapshot)"
printf 'cpu\t%s\t%s\t%s\t%s\n' "$CPU0_TOTAL" "$CPU0_IDLE" "$CPU1_TOTAL" "$CPU1_IDLE"
printf 'network\t%s\t%s\t%s\t%s\n' "$NET0_RX" "$NET0_TX" "$NET1_RX" "$NET1_TX"
printf 'diskio\t%s\t%s\t%s\t%s\n' "$IO0_READ" "$IO0_WRITE" "$IO1_READ" "$IO1_WRITE"
awk '
  /^MemTotal:/ {total=$2} /^MemAvailable:/ {available=$2}
  /^MemFree:/ {free=$2} /^Buffers:/ {buffers=$2} /^Cached:/ {cached=$2}
  /^SwapTotal:/ {swap_total=$2} /^SwapFree:/ {swap_free=$2}
  END {
    if (!available) available=free+buffers+cached
    printf "memory\t%.0f\t%.0f\n",(total-available)*1024,total*1024
    printf "swap\t%.0f\t%.0f\n",(swap_total-swap_free)*1024,swap_total*1024
  }
' /proc/meminfo
awk '{printf "load\t%s\t%s\t%s\n",$1,$2,$3}' /proc/loadavg
awk '{printf "uptime\t%.0f\n",$1}' /proc/uptime
printf 'cores\t%s\n' "$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 1)"
printf 'kernel\t%s\n' "$(uname -r)"
OS=$(sed -n 's/^PRETTY_NAME=//p' /etc/os-release 2>/dev/null | head -1 | tr -d '"')
printf 'os\t%s\n' "${OS:-$(uname -s)}"
printf 'processes\t%s\n' "$(ps -e --no-headers 2>/dev/null | wc -l | tr -d ' ')"
if command -v ss >/dev/null 2>&1; then
  printf 'tcp\t%s\n' "$(ss -Htan 2>/dev/null | wc -l | tr -d ' ')"
else
  printf 'tcp\t%s\n' "$(awk 'NR>1' /proc/net/tcp /proc/net/tcp6 2>/dev/null | wc -l | tr -d ' ')"
fi
DISKS=$(df -P -l -B1 2>/dev/null | awk 'NR>1 && $1 ~ /^\// && $1 !~ /^\/dev\/loop/ && $6 !~ /^\/snap(\/|$)/ {
  gsub(/%/,"",$5)
  if (!($1 in mount) || length($6) < length(mount[$1])) {
    mount[$1]=$6; used[$1]=$3; total[$1]=$2; pct[$1]=$5
  }
} END {
  for (d in mount) if (!seen[mount[d]]++) printf "disk\t%s\t%s\t%s\t%s\n", mount[d], used[d], total[d], pct[d]
}' | sort -t$'\t' -k2,2)
if [ -n "$DISKS" ]; then
  printf '%s\n' "$DISKS"
else
  df -P -B1 / 2>/dev/null | awk 'NR>1 && !seen[$6]++ {gsub(/%/,"",$5); printf "disk\t%s\t%s\t%s\t%s\n",$6,$3,$2,$5}'
fi
'''


def _cleanup_control_dir():
    global _CONTROL_DIR
    if _CONTROL_DIR:
        shutil.rmtree(_CONTROL_DIR, ignore_errors=True)
        _CONTROL_DIR = None


atexit.register(_cleanup_control_dir)


def _control_path():
    global _CONTROL_DIR
    with _CACHE_LOCK:
        if not _CONTROL_DIR or not os.path.isdir(_CONTROL_DIR):
            _CONTROL_DIR = tempfile.mkdtemp(prefix='ssh-workbench-mon-')
            os.chmod(_CONTROL_DIR, 0o700)
        return str(Path(_CONTROL_DIR) / f'g{_CONTROL_GEN}-%C')


def invalidate(server_id=None):
    """Invalidate cached monitor snapshots and rotate SSH control sockets."""
    global _CONTROL_GEN
    with _CACHE_LOCK:
        _CONTROL_GEN += 1
        if server_id is None:
            _CACHE.clear()
            _INFLIGHT.clear()
        else:
            _CACHE.pop(server_id, None)
            _INFLIGHT.pop(server_id, None)


def _local_env():
    account = pwd.getpwuid(os.geteuid())
    env = {name: os.environ[name] for name in ('PATH', 'LANG', 'LC_CTYPE', 'TZ') if name in os.environ}
    env.update(HOME=account.pw_dir, USER=account.pw_name, LOGNAME=account.pw_name, LC_ALL='C')
    return env


def _number(value, default=0):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    return number if math.isfinite(number) else default


def parse_probe(output, sampled_at=None):
    """Parse the fixed tab-separated probe response into safe numeric metrics."""
    raw = {}
    disks = []
    for line in output.splitlines():
        fields = line.split('\t')
        if not fields:
            continue
        key = fields[0]
        if key == 'disk' and len(fields) == 5:
            disks.append({
                'mount': fields[1], 'used': int(_number(fields[2])), 'total': int(_number(fields[3])),
                'percent': max(0, min(100, int(_number(fields[4])))),
            })
        elif key == 'load' and len(fields) == 4:
            raw['load'] = fields[1:4]
        elif key in ('cpu', 'network', 'diskio', 'memory', 'swap'):
            raw[key] = fields[1:]
        elif len(fields) >= 2:
            raw[key] = fields[1]
    if not all(key in raw for key in ('cpu', 'network', 'diskio', 'memory', 'swap', 'load')):
        raise ValueError('监控数据不完整')

    cpu0, idle0, cpu1, idle1 = map(_number, raw['cpu'])
    total_delta, idle_delta = cpu1-cpu0, idle1-idle0
    cpu_percent = 0 if total_delta <= 0 else max(0, min(100, (total_delta-idle_delta)*100/total_delta))
    rx0, tx0, rx1, tx1 = map(_number, raw['network'])
    read0, write0, read1, write1 = map(_number, raw['diskio'])
    mem_used, mem_total = map(_number, raw['memory'])
    swap_used, swap_total = map(_number, raw['swap'])
    interval = 0.4

    return {
        'status': 'online',
        'sampledAt': sampled_at or datetime.now().astimezone().isoformat(timespec='seconds'),
        'cpuPercent': round(cpu_percent, 1), 'cpuCores': max(1, int(_number(raw.get('cores'), 1))),
        'memoryUsed': int(mem_used), 'memoryTotal': int(mem_total),
        'memoryPercent': round(mem_used*100/mem_total, 1) if mem_total else 0,
        'swapUsed': int(swap_used), 'swapTotal': int(swap_total),
        'swapPercent': round(swap_used*100/swap_total, 1) if swap_total else 0,
        'load': [round(_number(value), 2) for value in raw['load']],
        'disks': disks,
        'networkRxBytes': int(rx1), 'networkTxBytes': int(tx1),
        'networkRxRate': max(0, int((rx1-rx0)/interval)),
        'networkTxRate': max(0, int((tx1-tx0)/interval)),
        'diskReadRate': max(0, int((read1-read0)*512/interval)),
        'diskWriteRate': max(0, int((write1-write0)*512/interval)),
        'uptimeSeconds': int(_number(raw.get('uptime'))),
        'os': raw.get('os', 'Linux'), 'kernel': raw.get('kernel', ''),
        'processes': int(_number(raw.get('processes'))), 'tcpConnections': int(_number(raw.get('tcp'))),
    }


class ProbeError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def probe_failure(connection, stdout='', stderr='', timed_out=False):
    if isinstance(stdout, bytes):
        stdout = stdout.decode('utf-8', errors='replace')
    remote_started = PROBE_STARTED in stdout
    if connection.get('kind') == 'local' or remote_started:
        return ProbeError('collection_error', '指标采集超时。' if timed_out else '已连接，但指标采集失败。请检查账号权限和系统工具。')
    if timed_out:
        return ProbeError('connection_error', 'SSH 连接超时，请检查网络和服务器地址。')
    if 'Host key verification failed' in stderr or 'REMOTE HOST IDENTIFICATION HAS CHANGED' in stderr:
        return ProbeError('host_key_error', '主机指纹未确认或已变化，请在终端核对后重试。')
    if 'Permission denied (' in stderr or 'Authentication failed' in stderr:
        return ProbeError('authentication_error', 'SSH 认证失败，请检查登录账号、密码或密钥。')
    return ProbeError('connection_error', 'SSH 连接失败，请检查服务器地址、端口和网络。')


def _run_probe(connection, password):
    ticket = PasswordTicket(connection['user'], password) if password else None
    try:
        if connection.get('kind') == 'local':
            args = ['bash', '-s']
            env = _local_env()
        else:
            args = ssh_args(connection, False)
            args[2:2] = ['-o', 'BatchMode=no' if ticket else 'BatchMode=yes',
                         '-o', 'PreferredAuthentications=publickey,password' if ticket else 'PreferredAuthentications=publickey',
                         '-o', 'PasswordAuthentication=yes' if ticket else 'PasswordAuthentication=no',
                         '-o', 'NumberOfPasswordPrompts=1',
                         '-o', 'ControlMaster=auto',
                         '-o', 'ControlPersist=60',
                         '-o', 'ControlPath=' + _control_path()]
            env = os.environ.copy()
            if ticket:
                env.update(DISPLAY=env.get('DISPLAY') or ':0', SSH_ASKPASS=str(ROOT/'ssh-askpass.py'),
                           SSH_ASKPASS_REQUIRE='force', WORKBENCH_SSH_USER=connection['user'],
                           WORKBENCH_SSH_TICKET=ticket.path)
            env['LC_ALL'] = 'C'
        script = "printf '%s\n' '" + PROBE_STARTED + "'\n" + PROBE
        try:
            result = subprocess.run(args if connection.get('kind') == 'local' else [*args, 'bash -s'],
                                    input=script, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                    timeout=9, check=False, env=env, start_new_session=True)
        except subprocess.TimeoutExpired as exc:
            raise probe_failure(connection, exc.stdout or '', timed_out=True) from exc
        if result.returncode:
            raise probe_failure(connection, result.stdout, result.stderr)
        try:
            return parse_probe(result.stdout)
        except (ValueError, OverflowError) as exc:
            raise ProbeError('collection_error', '已连接，但返回的指标不完整，请检查系统工具和读取权限。') from exc
    finally:
        if ticket:
            ticket.close()


def _collect_server(store, server, connection):
    result = {**server, 'connection':connection['id'], 'user':connection.get('user', '')}
    try:
        private_connection, password = store.login_connection(connection['id'])
        result.update(user=private_connection['user'], **_run_probe(private_connection, password))
    except ProbeError as exc:
        result.update(status=exc.status, error=str(exc))
    except (OSError, ValueError, subprocess.SubprocessError, KeyError):
        result.update(status='collection_error', error='工作台暂时无法完成采集，请检查连接配置和本机执行环境。')
    result['checkedAt'] = datetime.now().astimezone().isoformat(timespec='seconds')
    return result


def _collect_candidates(store, server, candidates):
    last = None
    for connection in candidates:
        result = _collect_server(store, server, connection)
        last = result
        if result.get('status') == 'online':
            return result
        if result.get('status') in ('host_key_error', 'connection_error'):
            return result
    return last


def _probe_and_cache(store, identifier, base, candidates, candidate_ids, generation):
    try:
        result = _collect_candidates(store, base, candidates)
    except Exception:
        result = {**base, 'connection':candidates[0]['id'], 'status':'collection_error',
                  'checkedAt':datetime.now().astimezone().isoformat(timespec='seconds'), 'error':'监控采集失败。'}
    with _CACHE_LOCK:
        previous = _CACHE.get(identifier)
        if result.get('status') == 'online':
            result['lastSampledAt'] = result.get('sampledAt')
        elif previous and (previous[1].get('connection') == result.get('connection')
                           or previous[1].get('connection') in candidate_ids):
            result['lastSampledAt'] = previous[1].get('lastSampledAt') or previous[1].get('sampledAt')
        if _CONTROL_GEN == generation:
            _CACHE[identifier] = (time.monotonic(), result)
            active = _INFLIGHT.get(identifier)
            if active and active[0] == (generation, candidate_ids):
                _INFLIGHT.pop(identifier, None)
    return result


def snapshot(store, wait=True, refresh=True):
    """Return completed probes and optionally wait for pending servers."""
    state = store.current()
    connections = {item['id']: item for item in state.get('connections', [])}
    servers = state.get('servers', [])
    active_ids = {server['id'] for server in servers}
    with _CACHE_LOCK:
        for stale in [key for key in _CACHE if key not in active_ids]:
            _CACHE.pop(stale, None)
        for stale in [key for key in _INFLIGHT if key not in active_ids]:
            _INFLIGHT.pop(stale, None)
    now = time.monotonic()
    results, pending = {}, {}
    for server in servers:
        base = {'id': server['id'], 'name': server['name'], 'host': server['host'], 'port': server.get('port')}
        if server.get('kind') == 'nested':
            results[server['id']] = {**base, 'status': 'unsupported', 'error': '跳板机内层连接暂不支持独立监控。'}
            continue
        candidates = [connections[key] for key in server.get('connections', []) if key in connections
                      and connections[key].get('kind') != 'nested']
        if not candidates:
            results[server['id']] = {**base, 'status': 'unsupported', 'error': '没有可用于采集的 SSH 连接。'}
            continue
        # Prefer local or key-authenticated logins first, falling back to password logins if needed.
        candidates.sort(key=lambda item: (item.get('kind') != 'local', bool(item.get('passwordSet', False))))
        candidate_ids = tuple(item['id'] for item in candidates)
        with _CACHE_LOCK:
            cached = _CACHE.get(server['id'])
            if cached and cached[1].get('connection') not in candidate_ids:
                cached = None
            key = (_CONTROL_GEN, candidate_ids)
            running = _INFLIGHT.get(server['id'])
            collecting = running and running[0] == key and not running[1].done()
            if cached and not collecting and (not refresh or now - cached[0] < CACHE_TTL):
                results[server['id']] = {**cached[1], **base}
                continue
            if collecting:
                future = running[1]
            else:
                future = POOL.submit(_probe_and_cache, store, server['id'], base, candidates, candidate_ids, _CONTROL_GEN)
                _INFLIGHT[server['id']] = (key, future)
        pending[server['id']] = (base, candidates[0], future, cached)

    for identifier, (base, connection, future, cached) in pending.items():
        if not wait and not future.done():
            previous = cached[1] if cached else {
                'connection':connection['id'], 'user':connection.get('user', ''), 'status':'loading',
            }
            results[identifier] = {**previous, **base, 'refreshing':True}
            continue
        try:
            results[identifier] = future.result()
        except Exception:
            results[identifier] = {**base, 'connection':connection['id'], 'status':'collection_error',
                                   'checkedAt':datetime.now().astimezone().isoformat(timespec='seconds'), 'error':'监控采集失败。'}

    return {
        'servers': [results[server['id']] for server in servers],
        'generatedAt': datetime.now().astimezone().isoformat(timespec='seconds'),
        'refreshAfter': CACHE_TTL,
        'refreshing': any(server.get('refreshing', False) for server in results.values()),
    }

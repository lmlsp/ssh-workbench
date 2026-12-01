"""Local administrator password, initialized explicitly from the console."""

from collections import deque
import hashlib
import hmac
import json
import math
import secrets
import threading
import time

from settings import DATA


AUTH = DATA / 'admin.json'
USERNAME = 'admin'
ROUNDS = 600000


class LoginThrottled(Exception):
    def __init__(self, retry_after, message=None):
        self.retry_after = max(1, int(math.ceil(retry_after)))
        super().__init__(message or f'登录尝试过于频繁，请 {self.retry_after} 秒后再试')


class LoginRateLimiter:
    """Protect PBKDF2 login verification from brute-force and concurrent CPU DoS."""

    def __init__(self, max_failures=5, window_seconds=900, base_lock_seconds=30,
                 max_lock_seconds=300, global_limit=20, max_concurrent=2):
        self.max_failures = max_failures
        self.window_seconds = window_seconds
        self.base_lock_seconds = base_lock_seconds
        self.max_lock_seconds = max_lock_seconds
        self.global_limit = global_limit
        self.lock = threading.Lock()
        self.concurrency = threading.Semaphore(max_concurrent)
        self.attempts = {}
        self.blocked_until = {}
        self.global_attempts = deque()
        self.global_blocked_until = 0.0

    def _prune(self, now):
        cutoff = now - self.window_seconds
        while self.global_attempts and self.global_attempts[0] <= cutoff:
            self.global_attempts.popleft()
        stale = []
        for client, history in self.attempts.items():
            while history and history[0] <= cutoff:
                history.popleft()
            if not history and self.blocked_until.get(client, 0.0) <= now:
                stale.append(client)
        for client in stale:
            self.attempts.pop(client, None)
            self.blocked_until.pop(client, None)

    def check(self, client):
        now = time.monotonic()
        with self.lock:
            self._prune(now)
            remaining = max(self.global_blocked_until - now, self.blocked_until.get(client, 0.0) - now)
            if remaining > 0:
                raise LoginThrottled(remaining)

    def record(self, client, succeeded):
        now = time.monotonic()
        with self.lock:
            self._prune(now)
            if succeeded:
                self.attempts.pop(client, None)
                self.blocked_until.pop(client, None)
                return
            history = self.attempts.setdefault(client, deque())
            history.append(now)
            self.global_attempts.append(now)
            if len(history) >= self.max_failures:
                exponent = len(history) - self.max_failures
                delay = min(self.max_lock_seconds, self.base_lock_seconds * (2 ** exponent))
                self.blocked_until[client] = max(self.blocked_until.get(client, 0.0), now + delay)
            if len(self.global_attempts) >= self.global_limit:
                self.global_blocked_until = max(self.global_blocked_until, now + 60)

    def authenticate(self, client, username, password, checker=None):
        self.check(client)
        if not self.concurrency.acquire(timeout=2):
            raise LoginThrottled(2, '登录验证繁忙，请稍后再试')
        try:
            self.check(client)
            ok = (checker or verify)(username, password)
        finally:
            self.concurrency.release()
        self.record(client, ok)
        return ok


def derive(password, salt):
    return hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, ROUNDS)


def set_password(password):
    if not 12 <= len(password) <= 256:
        raise ValueError('密码需要至少 12 个字符，最多 256 个字符')
    salt = secrets.token_bytes(24)
    item = {'salt': salt.hex(), 'digest': derive(password, salt).hex()}
    draft = AUTH.with_suffix('.tmp')
    draft.write_text(json.dumps(item), encoding='utf-8')
    draft.chmod(0o600)
    draft.replace(AUTH)


def verify(username, password):
    if username != USERNAME or not isinstance(password, str) or not 1 <= len(password) <= 256:
        return False
    item = json.loads(AUTH.read_text(encoding='utf-8'))
    return hmac.compare_digest(derive(password, bytes.fromhex(item['salt'])), bytes.fromhex(item['digest']))

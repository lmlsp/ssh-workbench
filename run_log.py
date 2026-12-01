"""Persist safe execution summaries without commands, terminal output, or input values."""

from contextlib import closing
import json
import sqlite3
import threading
import time

SCHEMA = (
    'CREATE TABLE IF NOT EXISTS runs ('
    'seq INTEGER PRIMARY KEY, '
    'id TEXT UNIQUE, '
    'updated INTEGER NOT NULL, '
    'details TEXT NOT NULL, '
    'started_at INTEGER NOT NULL DEFAULT 0, '
    'phase TEXT NOT NULL DEFAULT "", '
    'status TEXT NOT NULL DEFAULT "", '
    'server_text TEXT NOT NULL DEFAULT "", '
    'task_text TEXT NOT NULL DEFAULT "")'
)
INDEXES = (
    'CREATE INDEX IF NOT EXISTS idx_runs_started_at ON runs(started_at DESC, seq DESC)',
    'CREATE INDEX IF NOT EXISTS idx_runs_status_seq ON runs(status, seq DESC)',
)
EXTRA_COLUMNS = (
    ('started_at', 'INTEGER NOT NULL DEFAULT 0'),
    ('phase', 'TEXT NOT NULL DEFAULT ""'),
    ('status', 'TEXT NOT NULL DEFAULT ""'),
    ('server_text', 'TEXT NOT NULL DEFAULT ""'),
    ('task_text', 'TEXT NOT NULL DEFAULT ""'),
)

ACTIVE = {'connecting', 'switching', 'dispatch', 'running', 'between', 'waiting', 'stopping'}
RECONCILABLE = ACTIVE | {'paused'}
DEFAULT_MAX_ENTRIES = 5000


def outcome(entry):
    """Map a persisted run snapshot to the compact status used by filters and cards."""
    phase = entry.get('phase')
    statuses = {step.get('status') for step in entry.get('steps', [])}
    if phase == 'succeeded':
        return 'succeeded'
    if phase == 'disconnected' or 'needs-review' in statuses:
        return 'review'
    if 'failed' in statuses:
        return 'failed'
    if phase in ACTIVE:
        return 'running'
    if phase == 'paused':
        return 'paused'
    if phase in ('ended', 'exited'):
        return 'cancelled'
    if 'interrupted' in statuses or 'detached' in statuses:
        return 'review'
    return phase or 'unknown'


def _index_fields(entry):
    target = entry.get('target') or {}
    server_text = ' '.join(str(target.get(key) or '') for key in ('name', 'host', 'port')).casefold()
    task_text = ' '.join(str(entry.get(key) or '') for key in ('name', 'user')).casefold()
    started_at = int(entry.get('startedAt') or 0)
    phase = str(entry.get('phase') or '')
    return started_at, phase, outcome(entry), server_text, task_text


class RunLog:
    def __init__(self, path, max_entries=DEFAULT_MAX_ENTRIES):
        self.path = path
        self.max_entries = max_entries
        self._lock = threading.Lock()
        self._initialized = None

    def _connect(self):
        db = sqlite3.connect(self.path, timeout=10)
        db.execute('PRAGMA busy_timeout=5000')
        return db

    def _ensure_schema(self, db):
        if self._initialized == self.path:
            return
        with self._lock:
            if self._initialized == self.path:
                return
            db.execute('PRAGMA journal_mode=WAL')
            db.execute('PRAGMA synchronous=NORMAL')
            db.execute(SCHEMA)
            existing = {row[1] for row in db.execute('PRAGMA table_info(runs)')}
            migrated = False
            for column, definition in EXTRA_COLUMNS:
                if column not in existing:
                    db.execute(f'ALTER TABLE runs ADD COLUMN {column} {definition}')
                    migrated = True
            if migrated:
                rows = db.execute('SELECT seq, details FROM runs').fetchall()
                for seq, details in rows:
                    entry = json.loads(details)
                    started_at, phase, status, server_text, task_text = _index_fields(entry)
                    db.execute(
                        'UPDATE runs SET started_at=?, phase=?, status=?, server_text=?, task_text=? WHERE seq=?',
                        (started_at, phase, status, server_text, task_text, seq),
                    )
            for statement in INDEXES:
                db.execute(statement)
            db.commit()
            self._initialized = self.path

    def save(self, entry):
        started_at, phase, status, server_text, task_text = _index_fields(entry)
        payload = json.dumps(entry, ensure_ascii=False)
        now = int(time.time() * 1000)
        with closing(self._connect()) as db, db:
            self._ensure_schema(db)
            db.execute(
                'INSERT INTO runs (id, updated, details, started_at, phase, status, server_text, task_text) '
                'VALUES (?, ?, ?, ?, ?, ?, ?, ?) '
                'ON CONFLICT(id) DO UPDATE SET '
                'updated=excluded.updated, details=excluded.details, started_at=excluded.started_at, '
                'phase=excluded.phase, status=excluded.status, server_text=excluded.server_text, '
                'task_text=excluded.task_text',
                (entry['id'], now, payload, started_at, phase, status, server_text, task_text),
            )
            if self.max_entries and self.max_entries > 0:
                db.execute(
                    'DELETE FROM runs WHERE seq < ('
                    'SELECT seq FROM runs ORDER BY seq DESC LIMIT 1 OFFSET ?)',
                    (self.max_entries - 1,),
                )

    def page(self, before=None, limit=30, server=None, query=None, status=None, since=None, reconcile=None):
        if not self.path.exists():
            return {'runs': [], 'before': None}
        limit = max(1, min(int(limit), 200))
        server = (server or '').strip().casefold()
        query = (query or '').strip().casefold()
        clauses = []
        params = []
        if before is not None:
            clauses.append('seq < ?')
            params.append(before)
        if since is not None:
            clauses.append('started_at >= ?')
            params.append(since)
        if server:
            clauses.append('instr(server_text, ?) > 0')
            params.append(server)
        if query:
            clauses.append('instr(task_text, ?) > 0')
            params.append(query)
        if status:
            if reconcile and status == 'review':
                placeholders = ','.join('?' for _ in RECONCILABLE)
                clauses.append(f'(status = ? OR phase IN ({placeholders}))')
                params.extend([status, *RECONCILABLE])
            else:
                clauses.append('status = ?')
                params.append(status)
        where = ('WHERE ' + ' AND '.join(clauses) + ' ') if clauses else ''
        sql = f'SELECT seq, updated, details FROM runs {where}ORDER BY seq DESC'
        with closing(self._connect()) as db:
            self._ensure_schema(db)
            cursor = db.execute(sql, params)
            matches = []
            for sequence, updated, details in cursor:
                entry = json.loads(details)
                entry['updatedAt'] = updated
                if reconcile:
                    reconcile(entry)
                entry['status'] = outcome(entry)
                if status and entry['status'] != status:
                    continue
                matches.append((sequence, entry))
                if len(matches) > limit:
                    break
        runs = [entry for _, entry in matches[:limit]]
        return {'runs': runs, 'before': matches[limit - 1][0] if len(matches) > limit else None}

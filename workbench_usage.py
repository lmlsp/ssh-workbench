"""Local cumulative counts, independent of execution-log pruning.

Only run digests, catalog references and integers are stored here. Nothing from
a command body, prompt, parameter, address, credential or output is collected.
"""
from contextlib import closing
from hashlib import sha256
import logging
import sqlite3
import threading


class UsageCounts:
    def __init__(self, path):
        self.path = path
        self.lock = threading.Lock()

    def _connect(self):
        db = sqlite3.connect(self.path, timeout=.6)
        try:
            self.path.chmod(0o600)
            db.execute('CREATE TABLE IF NOT EXISTS accepted (digest BLOB PRIMARY KEY) WITHOUT ROWID')
            db.execute('CREATE TABLE IF NOT EXISTS totals ('
                       'kind TEXT NOT NULL, connection_id TEXT NOT NULL, item_id TEXT NOT NULL, '
                       'uses INTEGER NOT NULL, PRIMARY KEY (kind, connection_id, item_id)) WITHOUT ROWID')
        except Exception:
            db.close()
            raise
        return db

    def accepted(self, run_id, kind, connection_id, item_id):
        """Increment only after the runtime accepted a *top-level* request.

        Same run ID is a no-op even if a caller supplies different metadata.
        On telemetry failure the execution result MUST still be returned; the
        caller must not encourage a second launch by failing the request.
        """
        if (kind not in ('command', 'flow') or
                not all(isinstance(key, str) and 0 < len(key) <= 256
                        for key in (run_id, connection_id, item_id))):
            return None
        try:
            digest = sha256(run_id.encode('utf-8')).digest()
            row = (kind, connection_id, item_id)
            with self.lock, closing(self._connect()) as db, db:
                added = db.execute('INSERT OR IGNORE INTO accepted VALUES (?)', (digest,)).rowcount
                if added:
                    db.execute('INSERT INTO totals VALUES (?,?,?,1) '
                               'ON CONFLICT(kind,connection_id,item_id) DO UPDATE SET uses=uses+1', row)
                hit = db.execute('SELECT uses FROM totals WHERE kind=? AND connection_id=? AND item_id=?', row).fetchone()
                return hit[0] if hit else None
        except (OSError, sqlite3.Error, UnicodeError):
            logging.warning('Usage count not saved; launch already accepted')
            return None

    def annotate(self, public_state):
        """Enrich the existing authenticated state; never alter the catalog."""
        try:
            with self.lock, closing(self._connect()) as db:
                counts = {(kind, connection, item): uses for kind, connection, item, uses in
                          db.execute('SELECT kind, connection_id, item_id, uses FROM totals')}
        except (OSError, sqlite3.Error):
            logging.warning('Usage counts unavailable')
            return dict(public_state, usageAvailable=False)
        state = dict(public_state, usageAvailable=True)
        for group, kind in (('commands', 'command'), ('flows', 'flow')):
            state[group] = [
                dict(item, acceptedCount=counts.get((kind, item.get('connection'), item.get('id')), 0))
                for item in public_state.get(group, [])
            ]
        return state

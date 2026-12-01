"""Local-only settings shared by the server and the SSH client."""

import os
from pathlib import Path
import stat


ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get('WORKBENCH_DATA_DIR', ROOT / '.data')).expanduser().resolve()
KEY_FILE = (Path(os.environ['WORKBENCH_KEY_FILE']).expanduser().resolve()
            if os.environ.get('WORKBENCH_KEY_FILE') else DATA / 'workbench.key')
PORT = int(os.environ.get('WORKBENCH_PORT', '14441'))
LOCAL_TERMINAL_ENABLED = os.environ.get('WORKBENCH_ENABLE_LOCAL_TERMINAL') == '1' and os.geteuid() != 0


def setup_data():
    DATA.mkdir(mode=0o700, parents=True, exist_ok=True)
    owner = DATA.stat()
    if owner.st_uid != os.getuid() or stat.S_IMODE(owner.st_mode) & 0o077:
        raise PermissionError(f'Set {DATA} to mode 0700 and give it to the current user')
    if KEY_FILE.exists():
        key_stat = KEY_FILE.stat()
        if key_stat.st_uid != os.getuid() or stat.S_IMODE(key_stat.st_mode) & 0o077:
            raise PermissionError(f'Set {KEY_FILE} to mode 0600 and give it to the current user')

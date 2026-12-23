#!/bin/bash
# For the field "Setup script" of the cloud environment. It installs what the checks need, sets the author of
# the commits, and turns off the attribution lines and the session link in commits and pull requests.
pip install --break-system-packages pyyaml 'opencc-python-reimplemented==0.1.7' pillow
npm install -g playwright-core@1.57.0
git config --global user.name jayliang42
D=users.noreply.github.com; git config --global user.email "jayliang42@$D"
python3 - <<'P'
import json
from pathlib import Path
f = Path.home() / '.claude/settings.json'; f.parent.mkdir(exist_ok=True)
s = json.loads(f.read_text()) if f.exists() else {}
s['attribution'] = {'commit': '', 'pr': '', 'sessionUrl': False}
f.write_text(json.dumps(s, indent=2))
P
exit 0

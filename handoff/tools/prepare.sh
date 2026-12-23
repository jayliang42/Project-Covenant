#!/bin/bash
# prepare.sh : run it once in each clone or worktree. Downloads the two public-domain Bible texts and the packages of the app.
HERE=$(cd "$(dirname "$0")" && pwd); source "$HERE/env.sh"; cd "$COV_REPO" || exit 1
[ -f app/tools/.sources/ChiUn.json ] && [ -d app/tools/.sources/web/json ] || $COV_PY app/tools/fetch_sources.py || $COV_PY "$HERE/fetch_raw.py" app/tools/.sources
[ -d app/src/data/bible ] || $COV_PY app/tools/build_bible.py
cd app && npm ci

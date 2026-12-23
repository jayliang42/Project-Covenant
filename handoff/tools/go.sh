#!/bin/bash
# go.sh <worktree> <outdir> : every check before a pull request. About 3 minutes on the Mac; run it in the background.
# Expect: audit_markdown exit 0, publication_audit=PASS twice, problems 0, more than 200 tests, fail 0, 0 errors, Complete.
D=$(cd "$(dirname "$0")" && pwd); source "$D/env.sh"; T=$(cd "$1" && pwd); mkdir -p "$2"; O=$(cd "$2" && pwd); cd "$T"
bash "$D/fastchecks.sh" "$T" > $O/fc.txt 2>&1 &
$COV_PY scripts/audit_publication.py --history-content > $O/h.txt 2>&1 &
(cd app; npm test > $O/t.txt 2>&1) &
(cd app; npm run check > $O/c.txt 2>&1; PUBLIC_NATIVE= BASE_PATH=/Project-Covenant/learn/ npm run build -- --force > $O/b.txt 2>&1) &
wait
tail -9 $O/fc.txt; tail -1 $O/h.txt; grep -E '(pass|fail) [0-9]' $O/t.txt; grep -E '^not ok|✖' $O/t.txt | head -5; tail -4 $O/c.txt; tail -2 $O/b.txt

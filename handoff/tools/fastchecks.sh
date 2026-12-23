#!/bin/bash
# fastchecks.sh <worktree> : the repository's checks, side by side, with .sources moved aside (as in CI)
source "$(dirname "$0")/env.sh"; cd "$1" || exit 1; export A=$(mktemp -d) V=$COV_PY
[ -d app/tools/.sources ] && mv app/tools/.sources "$A/" && trap 'mv "$A/.sources" app/tools/.sources' EXIT
( $V scripts/audit_markdown.py >/dev/null 2>&1; echo "audit_markdown exit $?" ) & ( $V scripts/audit_publication.py | tail -1 ) &
( $V app/tools/check_lessons.py | tail -1; $V app/tools/check_cards.py | tail -1; $V app/tools/check_scenes.py | tail -1 ) & wait
export PYTHONPATH="$PWD:$PWD/tests"
ls tests/test_*.py | sed 's#/#.#; s#\.py$##' | xargs -P 4 -n 1 sh -c '$V -m unittest $0 > $A/$0.log 2>&1; echo $? > $A/$0.rc'
n=0; for f in "$A"/*.log; do k=$(grep -o '^Ran [0-9]*' "$f" | grep -o '[0-9]*'); n=$((n+${k:-0})); [ "$(cat "${f%.log}.rc")" = 0 ] || { echo "FAIL $f"; tail -15 "$f"; }; done
echo "tests ran: $n"; [ "$n" -gt 200 ] || echo "FAIL: too few tests ran"; git diff --check; echo "diff-check exit $?"

#!/bin/bash
# mergepr.sh <number> <branch> : merge locally and push main when all five checks have passed.
# Run it in a clean checkout whose local main equals origin/main. It uses only the REST part of gh, which the cloud allows.
source "$(dirname "$0")/env.sh"; N=$1; B=$2; R=jayliang42/Project-Covenant; D=users.noreply.github.com; ME="jayliang42 <jayliang42@$D>"
cd "$COV_REPO" || exit 1; git fetch -q origin || exit 1; [ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 1; }
H=$(gh api repos/$R/pulls/$N --jq .head.sha) || exit 1; [ "$H" = "$(git rev-parse "origin/$B")" ] || { echo "heads differ"; exit 1; }
C=$(gh api "repos/$R/commits/$H/check-runs?per_page=100" --jq '.check_runs[]|[.name,.conclusion // .status]|@tsv')
[ "$(echo "$C" | grep -c 'success$')" -eq 5 ] && [ "$(echo "$C" | wc -l)" -eq 5 ] || { echo "$C"; echo "not yet"; exit 0; }
[ "$(git config user.name) <$(git config user.email)>" = "$ME" ] || { echo "set user.name and user.email first"; exit 1; }
git switch -q main && [ "$(git rev-parse main)" = "$(git rev-parse origin/main)" ] || { echo "main differs from origin/main"; exit 1; }
git merge --no-ff -m "Merge pull request #$N from jayliang42/$B" "origin/$B" >/dev/null && git diff --quiet main "origin/$B" || { echo "main differs from the branch: look"; exit 1; }
A=$($COV_PY scripts/audit_publication.py --history-content | tail -1); echo "$A"; [ "$A" = "publication_audit=PASS" ] || exit 1
W=$(git log --format='%an <%ae> | %cn <%ce>' origin/main..HEAD | sort -u); echo "$W"; [ "$W" = "$ME | $ME" ] || exit 1
git log --format=%B origin/main..HEAD | grep -iE '^(Claude-Session|Co-Authored-By|Generated)' && { echo "a trailer stands in a commit: look"; exit 1; }
git push -q origin main && git fetch -q && git log -1 --format=%h origin/main; gh api repos/$R/pulls/$N --jq .state

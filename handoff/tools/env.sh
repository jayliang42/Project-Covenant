# source this first. The defaults suit a clone with these tools beside or inside it.
export COV_REPO=${COV_REPO:-$(git rev-parse --show-toplevel)}
export COV_PY=${COV_PY:-python3}
export COV_TMP=${COV_TMP:-$(mktemp -d)}
[ -n "$PLAYWRIGHT" ] || { P=$(npm root -g 2>/dev/null)/playwright-core/index.js; [ -f "$P" ] && export PLAYWRIGHT=$P; }
true

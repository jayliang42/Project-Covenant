#!/bin/bash
# walk.sh <worktree with a built app/dist> <port> <track> <folder for pictures> id... : open the built lessons at three sizes
D=$(cd "$(dirname "$0")" && pwd); S=$(mktemp -d); mkdir -p "$S/Project-Covenant" "$4"; ln -s "$(cd "$1" && pwd)/app/dist" "$S/Project-Covenant/learn"
P=$2; T=learn/learn/$3; H=$4; shift 4
python3 -m http.server $P --bind 127.0.0.1 --directory "$S" >/dev/null 2>&1 & SRV=$!; trap 'kill $SRV' EXIT; sleep 1
n=$((($#+1)/2)); node "$D/w.mjs" $P $T "$H" "${@:1:$n}" & A=$!; [ $# -gt $n ] && node "$D/w.mjs" $P $T "$H" "${@:$((n+1))}"; wait $A

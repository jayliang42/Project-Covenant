"""Report how lessons' sources are spread across kinds.

    python3 app/tools/source_report.py          # summary
    python3 app/tools/source_report.py --list   # also list lessons that cite only encyclopedias

A source counts as "primary" or "reference" when the lesson marks it with
`kind:`; Wikipedia and Britannica are counted as encyclopedias. The aim, from
the evaluation, is that church-history, background and doctrine lessons cite a
primary text or a standard reference work for their main claims, with
`supports:` saying which statement each source backs up.
"""
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1] / "src" / "content" / "lessons"
ENCYC = re.compile(r"wikipedia\.org|britannica\.com")


def front(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    end = text.index("\n---", 4)
    return yaml.safe_load(text[4:end]) or {}


def main() -> None:
    rows = []
    for p in sorted(ROOT.rglob("*.md")):
        srcs = front(p).get("sources") or []
        if not srcs:
            continue
        kinds = [s.get("kind") for s in srcs]
        enc = sum(1 for s in srcs if ENCYC.search(str(s.get("url", ""))))
        rows.append((p.relative_to(ROOT).as_posix(), len(srcs), enc, sum(1 for k in kinds if k), sum(1 for s in srcs if s.get("supports"))))
    total = sum(r[1] for r in rows)
    enc = sum(r[2] for r in rows)
    marked = sum(r[3] for r in rows)
    sup = sum(r[4] for r in rows)
    only_enc = [r for r in rows if r[2] == r[1]]
    print(f"lessons with sources: {len(rows)}")
    print(f"sources: {total}; encyclopedia: {enc} ({enc * 100 // max(total, 1)}%); marked primary/reference: {marked}; with supports: {sup}")
    print(f"lessons citing only encyclopedias: {len(only_enc)}")
    if "--list" in sys.argv:
        for r in only_enc:
            print("  ", r[0])


if __name__ == "__main__":
    main()

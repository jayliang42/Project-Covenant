"""Check that the source links listed in lessons still answer.

    python3 app/tools/check_links.py

Run monthly by .github/workflows/link-check.yml. Prints the links that fail and
exits 1 if any do. It only requests the listed URLs and sends nothing else.
"""
from __future__ import annotations

import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

LESSONS = Path(__file__).resolve().parent.parent / "src" / "content" / "lessons"
UA = {"User-Agent": "Mozilla/5.0 (link check for a static study site)"}


def urls() -> dict[str, list[str]]:
    found: dict[str, list[str]] = {}
    for path in sorted(LESSONS.rglob("*.md")):
        head = path.read_text(encoding="utf-8").split("\n---", 1)[0]
        for url in re.findall(r'url:\s*"?(https?://[^"\s]+)', head):
            found.setdefault(url, []).append(f"{path.parent.name}/{path.stem}")
    return found


def check(url: str) -> str | None:
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers=UA, method=method)
            with urllib.request.urlopen(req, timeout=20) as res:
                if res.status < 400:
                    return None
        except Exception as err:  # noqa: BLE001
            last = f"{type(err).__name__}: {getattr(err, 'code', '') or getattr(err, 'reason', '') or err}"
    return last


def main() -> int:
    found = urls()
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(zip(found, pool.map(check, found)))
    bad = [(u, why) for u, why in results if why]
    print(f"{len(found)} links, {len(bad)} failed")
    for u, why in bad:
        print(f"- {u}\n  {why}\n  used in: {', '.join(found[u][:5])}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())

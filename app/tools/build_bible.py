"""Write the two public-domain Bible texts as one JSON file per book for the site.

    python3 app/tools/fetch_sources.py   # once
    python3 app/tools/build_bible.py

Output: app/src/data/bible/<slug>.json = {"zh": [[verse, ...] per chapter], "en": [...]}.
Chinese: Chinese Union Version (1919), simplified. English: World English Bible.
The text goes through the same clean-up as the lesson quotation checks (bible.py),
so a verse on a chapter page reads exactly as it does in a lesson.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bible  # noqa: E402

OUT = HERE.parent / "src" / "data" / "bible"


def slug(name: str) -> str:
    for k, v in (("III ", "3 "), ("II ", "2 "), ("I ", "1 ")):
        if name.startswith(k):
            name = v + name[len(k):]
            break
    return name.replace("Revelation of John", "Revelation").lower().replace(" ", "-")


def main() -> int:
    if not bible.enable_sources():
        print("Run fetch_sources.py first.")
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    books, names, _ = bible._chi_books()
    total = 0
    for book in books:
        name = book["name"]
        zh, en = [], []
        for ch in book["chapters"]:
            c = ch["chapter"]
            zh.append([bible.zh_quotes(bible._source_chi(name, c, v["verse"])) for v in ch["verses"]])
            last = max((x.get("verseNumber", 0) for x in bible._web_book(name) if x.get("chapterNumber") == c), default=0)
            en.append([bible._source_web(name, c, v) for v in range(1, last + 1)])
            total += len(ch["verses"])
        (OUT / f"{slug(name)}.json").write_text(json.dumps({"zh": zh, "en": en}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(books)} books, {total} verses -> {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

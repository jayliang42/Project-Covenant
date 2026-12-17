"""Check the review cards that are written by hand: app/src/data/cards/.

    python3 app/tools/check_cards.py

words.yaml adds an example verse and easy-to-mix-up words to glossary entries:
- every key and every `confuse` entry is a word in Glossary/README.md;
- `confuse` pairs go both ways and never name the word itself;
- `verse` is a single verse that is in scripture-lock.json, and its Chinese text holds the word;
- the verse passes the same privacy scan as the lessons' scripture blocks.

Card packs (packs/*.yaml) are checked here too once they exist. Exit status is 1 when a problem is found.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bible  # noqa: E402

sys.path.insert(0, str(HERE.parents[1] / "scripts"))
from audit_publication import scan_text as privacy_scan  # noqa: E402

APP = HERE.parent
CARDS = APP / "src" / "data" / "cards"
GLOSSARY = APP.parent / "Glossary" / "README.md"


def glossary_terms() -> dict[str, dict]:
    """The words the app reads from the glossary, the same way app/src/lib/glossary.mjs does."""
    terms: dict[str, dict] = {}
    lines = GLOSSARY.read_text(encoding="utf-8").splitlines()
    anchor = None
    in_terms = False
    for line in lines:
        m = re.match(r'^<a id="([a-z0-9-]+)"></a>$', line)
        if m:
            anchor = m.group(1)
            continue
        if re.match(r"^## .+? \| .+$", line):
            in_terms = bool(anchor and anchor.startswith("terms-"))
            continue
        m = re.match(r"^### (.+?) \| (.+)$", line)
        if m and in_terms and anchor:
            zh = m.group(2).strip()
            forms = [s.strip() for s in re.split(r"[（）()、/]", zh) if len(s.strip()) >= 2]
            terms[anchor] = {"en": m.group(1).strip(), "zh": zh, "forms": forms}
    return terms


def load_words() -> dict[str, dict]:
    path = CARDS / "words.yaml"
    if not path.exists():
        return {}
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def verse_text(ref: str) -> tuple[str, str]:
    """English and Chinese text of a single verse, read through bible.py (lock or sources)."""
    vs = bible.expand(ref)
    if len(vs) != 1:
        raise ValueError(f"not a single verse: {ref}")
    name, ch, v = vs[0]
    return bible.web(name, ch, v), bible.chi(name, ch, v)


def touch_verses() -> None:
    """Read every card verse once, so `check_lessons.py --update-lock` keeps them in the lock."""
    for entry in load_words().values():
        if isinstance(entry, dict) and entry.get("verse"):
            try:
                verse_text(str(entry["verse"]))
            except (KeyError, ValueError):
                pass


def check_words(terms: dict[str, dict]) -> list[str]:
    out: list[str] = []
    words = load_words()
    for wid, entry in words.items():
        where = f"words.yaml {wid}"
        if wid not in terms:
            out.append(f"{where}: not a word in Glossary/README.md")
            continue
        if not isinstance(entry, dict):
            out.append(f"{where}: needs `verse` or `confuse`")
            continue
        unknown = set(entry) - {"verse", "confuse"}
        if unknown:
            out.append(f"{where}: unknown fields {sorted(unknown)}")
        for other in entry.get("confuse") or []:
            if other == wid:
                out.append(f"{where}: confuse names the word itself")
            elif other not in terms:
                out.append(f"{where}: confuse {other} is not a word in the glossary")
            elif wid not in ((words.get(other) or {}).get("confuse") or []):
                out.append(f"{where}: confuse {other}, but {other} does not list {wid}")
        ref = entry.get("verse")
        if ref:
            try:
                en, zh = verse_text(str(ref))
            except KeyError as e:
                out.append(f"{where}: not in scripture-lock.json: {e.args[0]}")
                continue
            except ValueError as e:
                out.append(f"{where}: {e}")
                continue
            forms = terms[wid]["forms"]
            if not forms:
                out.append(f"{where}: {terms[wid]['zh']} is one character; give no example verse")
            elif not any(f in zh for f in forms):
                out.append(f"{where}: {ref} does not contain {'/'.join(forms)}")
            for lang, text in (("en", en), ("zh", zh)):
                hits = sorted({f.rule_id for f in privacy_scan(str(ref), text)})
                if hits:
                    out.append(f"{where}: {ref} ({lang}) trips the privacy scan: {', '.join(hits)}")
    return out


def main() -> int:
    terms = glossary_terms()
    problems = check_words(terms)
    for p in problems:
        print(p)
    words = load_words()
    print(f"words: {len(words)} entries, {sum(1 for e in words.values() if isinstance(e, dict) and e.get('verse'))} with a verse"
          f"  problems: {len(problems)}  (scripture from {'sources' if bible.using_sources() else 'lock'})")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())

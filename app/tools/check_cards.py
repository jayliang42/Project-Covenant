"""Check the review cards that are written by hand: app/src/data/cards/.

    python3 app/tools/check_cards.py

words.yaml adds an example verse and easy-to-mix-up words to glossary entries:
- every key and every `confuse` entry is a word in Glossary/README.md;
- `confuse` pairs go both ways and never name the word itself;
- `verse` is a single verse that is in scripture-lock.json, and its Chinese text holds the word;
- the verse passes the same privacy scan as the lessons' scripture blocks;
- `situation` has `zh` and `en`: the Chinese names the word, the English names it in English, both
  end with a question mark, and both pass the lessons' style rules and the privacy scan.

people.yaml gives a verse to people listed in app/src/data/topics.ts (PEOPLE):
- every name is in that list, once;
- `verse` is a single verse in the lock whose Chinese text holds the name (or one of its match words);
- `testament` is ot or nt.

Exit status is 1 when a problem is found.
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
from check_lessons import BAD as STYLE  # noqa: E402

APP = HERE.parent
CARDS = APP / "src" / "data" / "cards"
GLOSSARY = APP.parent / "Glossary" / "README.md"


def glossary_terms() -> dict[str, dict]:
    """The words the app reads from the glossary (the linked groups and Further Study), as app/src/lib/glossary.mjs does."""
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
            in_terms = bool(anchor and (anchor.startswith("terms-") or anchor == "further-study-terms"))
            continue
        m = re.match(r"^### (.+?) \| (.+)$", line)
        if m and in_terms and anchor:
            zh = m.group(2).strip()
            forms = [s.strip() for s in re.split(r"[（）()、/]", zh) if len(s.strip()) >= 2]
            terms[anchor] = {"en": m.group(1).strip(), "zh": zh, "forms": forms}
    return terms


TOPICS = APP / "src" / "data" / "topics.ts"


def people_list() -> dict[str, list[str]]:
    """PEOPLE in topics.ts: Chinese name -> the words that find lessons about the person."""
    text = TOPICS.read_text(encoding="utf-8")
    block = text[text.index("export const PEOPLE"):text.index("];", text.index("export const PEOPLE"))]
    out: dict[str, list[str]] = {}
    for m in re.finditer(r"\{ zh: '([^']+)', en: '[^']*'(?:, match: \[([^\]]*)\])? \}", block):
        out[m.group(1)] = re.findall(r"'([^']+)'", m.group(2)) if m.group(2) else [m.group(1)]
    return out


def load_people() -> list[dict]:
    path = CARDS / "people.yaml"
    if not path.exists():
        return []
    return yaml.safe_load(path.read_text(encoding="utf-8")) or []


def check_people() -> list[str]:
    out: list[str] = []
    known = people_list()
    seen: set[str] = set()
    for i, entry in enumerate(load_people()):
        name = (entry or {}).get("name", "")
        where = f"people.yaml #{i + 1} {name}"
        if name not in known:
            out.append(f"{where}: not a name in PEOPLE (app/src/data/topics.ts)")
            continue
        if name in seen:
            out.append(f"{where}: listed twice")
        seen.add(name)
        unknown = set(entry) - {"name", "verse", "testament", "not"}
        if unknown:
            out.append(f"{where}: unknown fields {sorted(unknown)}")
        if entry.get("testament") not in ("ot", "nt"):
            out.append(f"{where}: testament must be ot or nt")
        ref = entry.get("verse")
        if not ref:
            out.append(f"{where}: needs a verse")
            continue
        try:
            en, zh = verse_text(str(ref))
        except KeyError as e:
            out.append(f"{where}: not in scripture-lock.json: {e.args[0]}")
            continue
        except ValueError as e:
            out.append(f"{where}: {e}")
            continue
        longer = entry.get("not") or []
        if not any(w in zh.replace(x, "") for w in known[name] for x in longer or [""]):
            out.append(f"{where}: {ref} does not contain {'/'.join(known[name])}")
        for lang, text in (("en", en), ("zh", zh)):
            hits = sorted({f.rule_id for f in privacy_scan(str(ref), text)})
            if hits:
                out.append(f"{where}: {ref} ({lang}) trips the privacy scan: {', '.join(hits)}")
    return out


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
    entries = [e for e in load_words().values() if isinstance(e, dict)] + [e for e in load_people() if isinstance(e, dict)]
    for entry in entries:
        if entry.get("verse"):
            try:
                verse_text(str(entry["verse"]))
            except (KeyError, ValueError):
                pass


def check_situation(where: str, term: dict, s) -> list[str]:
    """A hand-written setting for the explain prompt: bilingual, names the word, asks a question, plain style."""
    if not isinstance(s, dict) or set(s) != {"zh", "en"} or not all(isinstance(v, str) and v.strip() for v in s.values()):
        return [f"{where}: situation needs non-empty `zh` and `en` and nothing else"]
    out = []
    zh, en = s["zh"].strip(), s["en"].strip()
    zh_names = [n for n in re.split(r"[（）()、/]", term["zh"]) if n]
    en_names = [n.strip() for n in re.split(r" or |/", term["en"]) if n.strip()]
    if not any(n in zh for n in zh_names):
        out.append(f"{where}: situation zh does not name {term['zh']}")
    if not any(n.lower() in en.lower() for n in en_names):
        out.append(f"{where}: situation en does not name {term['en']}")
    if not zh.endswith("？"):
        out.append(f"{where}: situation zh does not end with ？")
    if not en.endswith("?"):
        out.append(f"{where}: situation en does not end with ?")
    prose = re.sub(r"“[^”]*”", "“”", zh + "\n" + en)  # quoted words are not our prose
    for pat, label in STYLE:
        if re.search(pat, prose):
            out.append(f"{where}: situation style[{label}]")
    for lang, text in (("en", en), ("zh", zh)):
        hits = sorted({f.rule_id for f in privacy_scan(where, text)})
        if hits:
            out.append(f"{where}: situation ({lang}) trips the privacy scan: {', '.join(hits)}")
    return out


def check_words(terms: dict[str, dict]) -> list[str]:
    out: list[str] = []
    words = load_words()
    for wid, entry in words.items():
        where = f"words.yaml {wid}"
        if wid not in terms:
            out.append(f"{where}: not a word in Glossary/README.md")
            continue
        if not isinstance(entry, dict):
            out.append(f"{where}: needs `verse`, `confuse` or `situation`")
            continue
        unknown = set(entry) - {"verse", "confuse", "situation"}
        if unknown:
            out.append(f"{where}: unknown fields {sorted(unknown)}")
        for other in entry.get("confuse") or []:
            if other == wid:
                out.append(f"{where}: confuse names the word itself")
            elif other not in terms:
                out.append(f"{where}: confuse {other} is not a word in the glossary")
            elif wid not in ((words.get(other) or {}).get("confuse") or []):
                out.append(f"{where}: confuse {other}, but {other} does not list {wid}")
        if "situation" in entry:
            out += check_situation(where, terms[wid], entry["situation"])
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
    problems = check_words(terms) + check_people()
    for p in problems:
        print(p)
    words = load_words()
    print(f"words: {len(words)} entries, {sum(1 for e in words.values() if isinstance(e, dict) and e.get('verse'))} with a verse"
          f", {sum(1 for e in words.values() if isinstance(e, dict) and e.get('situation'))} with a situation"
          f"; people: {len(load_people())}  problems: {len(problems)}  (scripture from {'sources' if bible.using_sources() else 'lock'})")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())

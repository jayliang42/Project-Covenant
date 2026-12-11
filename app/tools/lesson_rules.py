"""Template rules for lessons: the numbers CONTENT_GUIDE.md asks for, as checks.

Each rule returns short messages. check_lessons.py runs them and compares the
result with template-baseline.json, a list of lessons that do not meet a rule
yet. The list may only shrink: a lesson outside it must pass, and a lesson in it
that passes must be taken out.

This module needs no third-party package, so the unit tests can import it.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASELINE_PATH = HERE / "template-baseline.json"
_COUNTS: dict[str, list[int]] | None = None

# rule id -> one line for the report
RULES = {
    "commentary": "chapter lesson: at least 500 Chinese characters of explanation",
    "quote-share": "chapter lesson: quotations are at most 25% of the body",
    "quote-length": "chapter lesson: no quotation longer than 20 Chinese characters",
    "headings": "chapter lesson: headings carry verse ranges and cover the chapter",
    "verse-range": "chapter lesson: verse numbers named in the body exist in the chapter",
    "before-repeat": "chapter lesson: the first sentence of `before` is not shared with another lesson",
    "pointer": "chapter lesson: no sentence that only points to another lesson",
    "reflect": "chapter lesson: no `reflect` beside `study`",
    "quiz-count": "chapter lesson: three or four quiz questions",
    "summary": "summary: at most 60 Chinese characters (65 outside chapter lessons), no quotation",
    "explain": "quiz: the explanation says why, in at least 15 Chinese characters",
    "option-length": "quiz: the right answer is not much longer than the wrong ones",
    "quiz-shape": "quiz: order, match and cloze questions have the fields they need",
}

_CJK = re.compile(r"[一-鿿]")


def han(t: str | None) -> int:
    """Number of Chinese characters."""
    return len(_CJK.findall(t or ""))


def zh(x) -> str:
    return (x.get("zh") or "") if isinstance(x, dict) else (x or "")


def en(x) -> str:
    return (x.get("en") or "") if isinstance(x, dict) else ""


def is_chapter_lesson(fm: dict) -> bool:
    return bool(fm.get("study"))


def zh_body(body: str) -> str:
    """The Chinese half of the body: text before <br> on each line, headings left out."""
    parts = []
    for line in body.split("\n"):
        if not line.strip() or line.startswith("#"):
            continue
        for piece in line.split("<br>"):
            if han(piece) > 0.2 * len(piece):
                parts.append(piece)
    return " ".join(parts)


def quotes(text: str) -> list[str]:
    """Quoted passages: the words inside “ ” that hold six or more Chinese characters."""
    return [q for q in re.findall(r"“([^”]*)”", text) if han(q) >= 6]


def measure(body: str) -> dict:
    text = zh_body(body)
    total = han(text)
    qs = quotes(text)
    quoted = sum(han(q) for q in qs)
    return {
        "total": total,
        "commentary": total - quoted,
        "share": quoted / total if total else 0.0,
        "longest": max((han(q) for q in qs), default=0),
    }


def verse_counts() -> dict[str, list[int]]:
    global _COUNTS
    if _COUNTS is None:
        _COUNTS = json.loads((HERE / "verse-counts.json").read_text(encoding="utf-8"))["books"]
    return _COUNTS


_BOOK_ALIAS = {"Psalm": "Psalms", "Revelation": "Revelation of John", "Song of Songs": "Song of Solomon"}


def scope(fm: dict):
    """(book, first chapter, last chapter) from an English title "Reading <Book> <n>[–<m>]: …"."""
    t = en(fm.get("title"))
    m = re.match(r"^Reading ((?:[123] )?[A-Za-z][A-Za-z ]*?) (\d+)(?:[–-](\d+))?[:,]", t)
    if not m:
        return None
    name = _BOOK_ALIAS.get(m.group(1), m.group(1))
    m2 = re.match(r"^([123]) (.+)$", name)
    if m2:
        name = {"1": "I ", "2": "II ", "3": "III "}[m2.group(1)] + m2.group(2)
    if name not in verse_counts():
        return None
    return name, int(m.group(2)), int(m.group(3) or m.group(2))


def verse_span(fm: dict):
    """(first verse, last verse) when the English title names part of a chapter, "Reading <Book> <n>:<a>-<b>: …"."""
    m = re.match(r"^Reading (?:[123] )?[A-Za-z][A-Za-z ]*? \d+:(\d+)[–-](\d+)[:,]", en(fm.get("title")))
    return (int(m.group(1)), int(m.group(2))) if m else None


_ZH_RANGE = re.compile(
    r"（\s*(?:(\d+)(?:\s*[–-]\s*(\d+))?\s*节|(\d+)[:：](\d+)(?:\s*[–-]\s*(?:(\d+)[:：])?(\d+))?|(\d+)(?:\s*[–-]\s*(\d+))?\s*[章篇])\s*）"
)
_EN_RANGE = re.compile(
    r"\(\s*(?:verses?\s+\d+(?:\s*[–-]\s*\d+)?|\d+:\d+(?:\s*[–-]\s*(?:\d+:)?\d+)?|(?:chapters?|psalms?)\s+\d+(?:\s*[–-]\s*\d+)?)\s*\)",
    re.I,
)


def headings(body: str) -> list[str]:
    return [line for line in body.split("\n") if line.startswith("## ")]


def heading_verses(h: str, chapter: int | None = None) -> set[int] | None:
    """Verses a heading names in the lesson's chapter, e.g. （13–16 节） -> {13..16}. None when it names no range.

    A range in another chapter, such as （52:13–15） in a lesson on chapter 53, counts as present but adds no verses.
    """
    m = _ZH_RANGE.search(h.split("|")[0])
    if not m:
        return None
    if m.group(1):
        a, b = int(m.group(1)), int(m.group(2) or m.group(1))
        return set(range(a, b + 1))
    if m.group(3) and not m.group(5) and (chapter is None or int(m.group(3)) == chapter):
        a = int(m.group(4))
        b = int(m.group(6) or a)
        return set(range(a, b + 1))
    return set()  # whole chapters or a range across chapters: counted as present, not measured


def check_headings(fm: dict, body: str) -> list[str]:
    hs = headings(body)
    if not hs:
        return ["no section headings"]
    out = []
    missing = [h for h in hs if not _ZH_RANGE.search(h.split("|")[0]) or not _EN_RANGE.search(h.split("|", 1)[-1])]
    if len(missing) > 1:
        out.append(f"{len(missing)} headings without a verse range in both languages (one is allowed)")
    sc = scope(fm)
    if sc and sc[1] == sc[2]:
        n = verse_counts()[sc[0]][sc[1] - 1]
        first, last = verse_span(fm) or (1, n)
        last = min(last, n)
        seen: set[int] = set()
        for h in hs:
            named = heading_verses(h, sc[1]) or set()
            seen |= {v for v in named if first <= v <= last}
            bad = [v for v in named if v > n]
            if bad:
                out.append(f"heading names verse {max(bad)}; the chapter has {n}")
        want = last - first + 1
        if len(seen) < 0.8 * want:
            out.append(f"headings cover {len(seen)} of {want} verses (need 80%)")
    return out


def check_verse_numbers(fm: dict, body: str) -> list[str]:
    sc = scope(fm)
    if not sc or sc[1] != sc[2]:
        return []
    n = verse_counts()[sc[0]][sc[1] - 1]
    text = re.sub(r"“[^”]*”", "", zh_body(body))
    out = []
    for m in re.finditer(r"(?<![:：\d])(\d+)(?:\s*[–-]\s*(\d+))?\s*节", text):
        top = int(m.group(2) or m.group(1))
        if top > n:
            out.append(f"verse {top} named; the chapter has {n}")
    return out


def first_sentence(text: str) -> str:
    return re.split(r"(?<=[。！？])", text.strip())[0]


def pointer_sentences(body: str) -> list[str]:
    """Sentences that do nothing but name other lessons: “课名”一课讲了……。"""
    text = zh_body(body)
    out = []
    for s in re.split(r"(?<=[。！？])", text):
        s = s.strip()
        if re.match(r"^“[^”]+”一课", s):
            out.append(s[:30])
    return out


def option_text(o) -> str:
    return zh(o) or en(o) or (o if isinstance(o, str) else "")


def size(t: str) -> int:
    return han(t) or len(t)


def check_question(q: dict) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    kind = q.get("type", "choice")
    ex = zh(q.get("explain"))
    if han(ex) < 15 or re.fullmatch(r"\s*见[^。]{2,40}。?\s*", ex):
        out.setdefault("explain", []).append(f"explanation too thin: {ex[:24]}")
    if kind == "choice":
        opts = [size(option_text(o)) for o in q.get("options") or []]
        a = q.get("answer", 0)
        others = [v for i, v in enumerate(opts) if i != a]
        if others and 0 <= a < len(opts):
            mean = sum(others) / len(others)
            if opts[a] > 1.35 * mean and opts[a] - mean >= 3:
                out.setdefault("option-length", []).append(f"right answer {opts[a]} characters, wrong ones average {mean:.1f}")
    elif kind == "order":
        items = q.get("items") or []
        if not 3 <= len(items) <= 5:
            out.setdefault("quiz-shape", []).append("order question needs 3 to 5 items")
    elif kind == "match":
        pairs = q.get("pairs") or []
        if not 3 <= len(pairs) <= 4 or any(not (isinstance(p, dict) and p.get("left") and p.get("right")) for p in pairs):
            out.setdefault("quiz-shape", []).append("match question needs 3 or 4 pairs, each with left and right")
    elif kind == "cloze":
        if not q.get("verse") or not q.get("blank") or len(q.get("options") or []) != 2:
            out.setdefault("quiz-shape", []).append("cloze question needs verse, blank and two wrong options")
    else:
        out.setdefault("quiz-shape", []).append(f"unknown question type: {kind}")
    return out


def check_cloze(fm: dict) -> list[str]:
    out = []
    blocks = {s.get("refEn"): s.get("text") or {} for s in fm.get("scripture") or []}
    for q in fm.get("check") or []:
        if q.get("type") != "cloze" or not q.get("verse") or not q.get("blank"):
            continue
        text = blocks.get(q["verse"])
        if text is None:
            out.append(f"cloze verse {q['verse']} is not one of the lesson's scripture blocks")
            continue
        for lang in ("zh", "en"):
            blank = (q["blank"].get(lang) or "") if isinstance(q["blank"], dict) else ""
            if blank and blank not in (text.get(lang) or ""):
                out.append(f"cloze blank not in {q['verse']} ({lang}): {blank}")
    return out


def check_lesson(fm: dict, body: str, shared_before: set[str] | None = None) -> dict[str, list[str]]:
    """rule id -> messages, for one lesson. An empty dict means every rule passes."""
    out: dict[str, list[str]] = {}

    def add(rule: str, msgs):
        msgs = [msgs] if isinstance(msgs, str) else list(msgs)
        if msgs:
            out.setdefault(rule, []).extend(msgs)

    chapter = is_chapter_lesson(fm)
    summary = zh(fm.get("summary"))
    limit = 60 if chapter else 65
    if han(summary) > limit:
        add("summary", f"summary has {han(summary)} Chinese characters (limit {limit})")
    if quotes(summary):
        add("summary", "summary holds a quotation")
    for q in fm.get("check") or []:
        for rule, msgs in check_question(q).items():
            add(rule, msgs)
    add("quiz-shape", check_cloze(fm))
    if not chapter:
        return out

    m = measure(body)
    if m["commentary"] < 500:
        add("commentary", f"{m['commentary']} Chinese characters of explanation (need 500)")
    if m["share"] > 0.25:
        add("quote-share", f"quotations are {m['share']:.0%} of the body (limit 25%)")
    if m["longest"] > 20:
        add("quote-length", f"a quotation of {m['longest']} Chinese characters (limit 20)")
    add("headings", check_headings(fm, body))
    add("verse-range", check_verse_numbers(fm, body))
    if shared_before and first_sentence(zh(fm.get("before"))) in shared_before:
        add("before-repeat", "`before` opens with a sentence another lesson also uses")
    add("pointer", [f"pointer sentence: {s}…" for s in pointer_sentences(body)])
    if fm.get("reflect"):
        add("reflect", "`reflect` is still present beside `study`")
    n = len(fm.get("check") or [])
    if not 3 <= n <= 4:
        add("quiz-count", f"{n} quiz questions (need 3 or 4)")
    return out


def shared_before_sentences(lessons: list[dict]) -> set[str]:
    seen: dict[str, int] = {}
    for fm in lessons:
        if is_chapter_lesson(fm) and fm.get("before"):
            s = first_sentence(zh(fm["before"]))
            seen[s] = seen.get(s, 0) + 1
    return {s for s, n in seen.items() if n > 1}


def load_baseline() -> dict[str, set[str]]:
    if not BASELINE_PATH.is_file():
        return {}
    data = json.loads(BASELINE_PATH.read_text(encoding="utf-8"))
    return {rule: set(ids) for rule, ids in data.get("lessons", {}).items()}


def write_baseline(found: dict[str, set[str]]) -> None:
    payload = {
        "note": "Lessons that do not meet a template rule yet. check_lessons.py lets these through and "
                "fails on any other lesson. Take a lesson out when it is fixed; never add one.",
        "lessons": {rule: sorted(ids) for rule, ids in sorted(found.items()) if ids},
    }
    BASELINE_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

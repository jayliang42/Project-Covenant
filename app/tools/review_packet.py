"""Build blind review packets for lessons and glossary groups, and grade what a reviewer hands back.

    python3 app/tools/review_packet.py make --out DIR FILE...          # named lessons
    python3 app/tools/review_packet.py make --out DIR --sample 20      # a random sample
    python3 app/tools/review_packet.py make --out DIR --changed main   # lessons changed since a ref
    python3 app/tools/review_packet.py groups                          # the glossary groups
    python3 app/tools/review_packet.py make --out DIR --glossary terms-0       # one glossary group
    python3 app/tools/review_packet.py make --out DIR --glossary all --changed main   # changed entries
    python3 app/tools/review_packet.py grade --packets DIR             # compare answers, list findings

The reviewer is an agent that did not write the lesson. For each lesson `make` writes:

    DIR/<id>.md          the passage, the lesson and the quiz with the options shuffled and no key
    DIR/<id>.after.md    the key and the explanations, to open after the answers are written down
    DIR/key.json         where each shuffled option came from (the reviewer does not open it)

The reviewer writes DIR/findings/<id>.json (see SCHEMA). `grade` compares the blind answers
with the key and prints every disagreement and finding. Exit status is 1 when a lesson has an
error-level finding, a wrong key, or no findings file.

A lesson that lists sources tells the reviewer it may open them, and only them.
A chapter-reading lesson gets its whole chapter when app/tools/.sources/ is present
(python3 app/tools/fetch_sources.py). Without it the packet holds only the verses the lesson
cites, from scripture-lock.json, and says so.

A glossary packet holds one group of Glossary/README.md: each entry in both languages, the verses
it names, the pages it links to, and its word card from app/src/data/cards/words.yaml. It has no
quiz and no .after.md file. The reviewer lists the entries it has read under "reviewed", and
`grade` reports the entries that are missing from that list.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import posixpath
import random
import re
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bible  # noqa: E402
import lesson_rules  # noqa: E402

APP = Path(__file__).resolve().parents[1]
ROOT = APP / "src" / "content" / "lessons"
GLOSSARY = "Glossary/README.md"
WORDS = "app/src/data/cards/words.yaml"
LETTERS = "ABCDE"
KINDS = ("scripture", "fact", "zh-en", "quiz", "tone", "sensitive")
SEVERITIES = ("error", "warn")
SCHEMA = """{
  "lesson": "<id>",
  "answers": {"1": "B", "2": ["C", "A", "B"], "3": {"1": "b", "2": "a"}},
  "findings": [
    {"kind": "scripture|fact|zh-en|quiz|tone|sensitive", "severity": "error|warn",
     "where": "body, section 2", "quote": "the words at fault", "problem": "what is wrong",
     "evidence": "the verse or source that shows it", "fix": "the smallest change that fixes it"}
  ]
}"""

GLOSSARY_SCHEMA = """{
  "lesson": "glossary/<group>",
  "reviewed": ["<id of every entry you have read>"],
  "findings": [
    {"kind": "scripture|fact|zh-en|tone|sensitive", "severity": "error|warn",
     "where": "<entry id>, definition", "quote": "the words at fault", "problem": "what is wrong",
     "evidence": "the verse or page that shows it", "fix": "the smallest change that fixes it"}
  ]
}"""


def split(path: Path):
    s = path.read_text(encoding="utf-8")
    if not s.startswith("---\n"):
        raise ValueError(f"no front matter: {path}")
    end = s.index("\n---\n", 4)
    return yaml.safe_load(s[4:end]), s[end + 5:]


def lesson_id(path: Path, root: Path | None = None) -> str:
    return path.resolve().relative_to((root or ROOT).resolve()).with_suffix("").as_posix()


def flat(lid: str) -> str:
    return lid.replace("/", "__")


def _rng(lid: str, n: int) -> random.Random:
    return random.Random(int(hashlib.sha256(f"{lid}#{n}".encode()).hexdigest()[:12], 16))


def both(x) -> str:
    if not x:
        return ""
    return f"{lesson_rules.zh(x)} / {lesson_rules.en(x)}"


def shuffle_question(lid: str, n: int, q: dict) -> tuple[list[str], dict]:
    """Lines to show the reviewer and the key entry for question n (1-based)."""
    kind = q.get("type", "choice")
    rng = _rng(lid, n)
    lines = [f"### {n}. ({kind}) {both(q.get('q'))}".rstrip(), ""]
    if kind == "order":
        idx = list(range(len(q["items"])))
        while len(idx) > 1 and idx == sorted(idx):
            rng.shuffle(idx)
        lines += [f"- {LETTERS[i]}. {both(q['items'][src])}" for i, src in enumerate(idx)]
        right = [LETTERS[idx.index(k)] for k in range(len(idx))]
        return lines + ["", "Answer with the letters in the right order."], {"type": kind, "answer": right}
    if kind == "match":
        idx = list(range(len(q["pairs"])))
        while len(idx) > 1 and idx == sorted(idx):
            rng.shuffle(idx)
        lines += [f"- {k + 1}. {both(p['left'])}" for k, p in enumerate(q["pairs"])]
        lines += [""] + [f"- {LETTERS[i].lower()}. {both(q['pairs'][src]['right'])}" for i, src in enumerate(idx)]
        right = {str(k + 1): LETTERS[idx.index(k)].lower() for k in range(len(idx))}
        return lines + ["", "Answer with a letter for each number."], {"type": kind, "answer": right}
    if kind == "cloze":
        options = [q["blank"]] + list(q.get("options") or [])
        lines.insert(1, f"\nFill the blank in {q.get('verse')}.")
        answer = 0
    else:
        options, answer = list(q.get("options") or []), int(q.get("answer", 0))
    idx = list(range(len(options)))
    rng.shuffle(idx)
    lines += [f"- {LETTERS[i]}. {both(options[src])}" for i, src in enumerate(idx)]
    return lines, {"type": kind, "answer": LETTERS[idx.index(answer)]}


def passage(fm: dict) -> tuple[list[str], str]:
    """The text to judge the lesson against, and a note on how complete it is."""
    out: list[str] = []
    sc = lesson_rules.scope(fm) if lesson_rules.is_chapter_lesson(fm) else None
    if sc and bible.enable_sources():
        name, first, last = sc
        counts = lesson_rules.verse_counts()[name]
        span = lesson_rules.verse_span(fm)
        for ch in range(first, last + 1):
            a, b = span if span and first == last else (1, counts[ch - 1])
            for v in range(a, b + 1):
                out.append(f"- {name} {ch}:{v} {bible.zh_quotes(bible.chi(name, ch, v))} / {bible.web(name, ch, v)}")
        return out, "whole passage"
    seen: set[tuple] = set()
    for block in fm.get("scripture") or []:
        try:
            verses = bible.expand(block["refEn"])
        except ValueError:
            out.append(f"- {block.get('refEn')}: (reference not parsed)")
            continue
        for name, ch, v in verses:
            if (name, ch, v) in seen:
                continue
            seen.add((name, ch, v))
            try:
                out.append(f"- {name} {ch}:{v} {bible.zh_quotes(bible.chi(name, ch, v))} / {bible.web(name, ch, v)}")
            except bible.NotInLock:
                out.append(f"- {name} {ch}:{v} (not in the lock)")
    note = "only the verses the lesson cites"
    if sc:
        note += "; run fetch_sources.py to get the whole chapter"
    return out, note


def build(path: Path, root: Path = ROOT) -> tuple[str, str, dict]:
    fm, body = split(path)
    lid = lesson_id(path, root)
    verses, note = passage(fm)
    front = [
        f"# Review packet | 审课材料：{lid}",
        "",
        "Follow `.claude/skills/review-lesson/SKILL.md`. Answer the quiz from the passage and the lesson "
        f"before you open `{flat(lid)}.after.md`.",
        "",
        f"## Passage ({note})",
        "",
        *verses,
        "",
        "## Lesson",
        "",
        f"- Title: {both(fm.get('title'))}",
        f"- Summary: {both(fm.get('summary'))}",
        f"- Before you read: {both(fm.get('before'))}",
        "",
        body.strip(),
        "",
    ]
    study = fm.get("study") or {}
    if any(study.get(k) for k in ("observe", "interpret", "apply")):
        front += ["## Study questions", ""]
        for layer in ("observe", "interpret", "apply"):
            front += [f"- ({layer}) {both(x)}" for x in study.get(layer) or []]
        front.append("")
    hard = fm.get("hard") or {}
    if hard:
        front += ["## Hard spot", "", f"- Q: {both(hard.get('q'))}", f"- A: {both(hard.get('a'))}", ""]
    sources = fm.get("sources") or []
    if sources:
        front += ["## Sources the lesson lists", "",
                  "You may open these sources, and only these, to check what the lesson says from outside the Bible. "
                  "Do not search for or open anything else.", ""]
        for s in sources:
            front.append("- " + json.dumps(s, ensure_ascii=False) if isinstance(s, dict) else f"- {s}")
        front.append("")
    key: dict[str, dict] = {}
    after = [f"# Key and explanations | 答案和解释：{lid}", "", "Open this only after your answers are written down.", ""]
    quiz = fm.get("check") or []
    if quiz:
        front += ["## Quiz (no key)", ""]
    for n, q in enumerate(quiz, 1):
        lines, entry = shuffle_question(lid, n, q)
        front += lines + [""]
        key[str(n)] = entry
        after += [f"- {n}. Key: {json.dumps(entry['answer'], ensure_ascii=False)}. Explanation: {both(q.get('explain'))}"]
    return "\n".join(front) + "\n", "\n".join(after) + "\n", {"quiz": key}


def start_folder(out: Path) -> None:
    """One folder holds one set: a second key.json would drop the first set from grading."""
    if (out / "key.json").exists():
        raise SystemExit(f"{out} already holds a set of packets (key.json). Give --out a new folder.")
    (out / "findings").mkdir(parents=True, exist_ok=True)


def write_packets(paths: list[Path], out: Path, root: Path = ROOT) -> None:
    start_folder(out)
    keys = {}
    for p in paths:
        front, after, key = build(p, root)
        lid = lesson_id(p, root)
        (out / f"{flat(lid)}.md").write_text(front, encoding="utf-8")
        (out / f"{flat(lid)}.after.md").write_text(after, encoding="utf-8")
        keys[lid] = key
    (out / "key.json").write_text(json.dumps(keys, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (out / "SCHEMA.txt").write_text(SCHEMA + "\n", encoding="utf-8")


def all_lessons() -> list[Path]:
    return sorted(ROOT.rglob("*.md"))


def changed_lessons(ref: str) -> list[Path]:
    rel = ROOT.relative_to(APP.parent).as_posix()
    out = subprocess.run(["git", "diff", "--name-only", "--diff-filter=AM", f"{ref}...HEAD", "--", rel],
                         cwd=APP.parent, check=True, capture_output=True, text=True).stdout.split()
    return [APP.parent / p for p in out if p.endswith(".md")]


def glossary_groups(text: str) -> list[dict]:
    """The word groups of the glossary page, with the same words as app/src/lib/glossary.mjs."""
    groups: list[dict] = []
    group = entry = anchor = None
    for line in text.splitlines():
        line = line.strip()
        if m := re.match(r'^<a id="([a-z0-9-]+)"></a>$', line):
            anchor, entry = m.group(1), None
        elif m := re.match(r"^## (.+)$", line):
            group = None
            if anchor and (anchor.startswith("terms-") or anchor == "further-study-terms"):
                group = {"id": anchor, "title": m.group(1), "intro": [], "entries": []}
                groups.append(group)
        elif group is None or not line or line.startswith("[Back to "):
            continue
        elif m := re.match(r"^### (.+)$", line):
            entry = {"id": anchor, "title": m.group(1), "lines": []}
            group["entries"].append(entry)
        else:
            (entry["lines"] if entry else group["intro"]).append(line.removesuffix("<br>"))
    return groups


def _arabic(name: str) -> str:
    return re.sub(r"^(I{1,3}) ", lambda m: f"{len(m.group(1))} ", name)


_BOOK = "|".join(sorted((re.escape(b) for b in [*map(_arabic, bible.BOOKS), *bible.ABBR, "Revelation"]), key=len, reverse=True))
_VERSES = r"\d+(?:-\d+)?(?!\d|:| [A-Z])"
_REF = re.compile(rf"\b({_BOOK}) (?:(\d+:\d+(?:-\d+)?(?:, {_VERSES}|[,;] \d+:\d+(?:-\d+)?)*)|(\d+)(?:(?:-| to )(\d+))?(?![\d:]))")


def cited(text: str) -> list[tuple[str, int, int]]:
    """Every verse the English text names. A chapter named without verses gives all its verses."""
    text = re.sub(r"\]\([^)]*\)", "]", text).replace("–", "-")
    out: list[tuple[str, int, int]] = []
    for book, verses, first, last in _REF.findall(text):
        if verses:
            out += bible.expand(f"{book} {verses}")
            continue
        name = bible.parse(f"{book} 1:1")[0]
        counts = lesson_rules.verse_counts()[name]
        for ch in range(int(first), int(last or first) + 1):
            out += [(name, ch, v) for v in range(1, (counts[ch - 1] if ch <= len(counts) else 1) + 1)]
    return list(dict.fromkeys(out))


def verse_lines(verses: list[tuple[str, int, int]]) -> tuple[list[str], int]:
    """The verses with their text, and how many of them the lock does not hold."""
    out, missing = [], []
    for name, ch, v in verses:
        counts = lesson_rules.verse_counts()[name]
        if not (1 <= ch <= len(counts) and 1 <= v <= counts[ch - 1]):
            out.append(f"- {name} {ch}:{v} (no such verse)")
            continue
        try:
            out.append(f"- {name} {ch}:{v} {bible.zh_quotes(bible.chi(name, ch, v))} / {bible.web(name, ch, v)}")
        except bible.NotInLock:
            missing.append(f"{name} {ch}:{v}")
    if missing:
        out.append(f"- Text not in the lock: {', '.join(missing)}")
    return out, len(missing)


def _from_root(line: str) -> str:
    """Link targets as paths from the repository root, because the packet is read elsewhere."""
    def fix(m):
        target = m.group(1)
        if re.match(r"[a-z]+:", target):
            return m.group(0)
        if target.startswith("#"):
            return f"]({GLOSSARY}{target})"
        return f"]({posixpath.normpath(posixpath.join(posixpath.dirname(GLOSSARY), target))})"
    return re.sub(r"\]\(([^)]*)\)", fix, line)


def build_glossary(group: dict, words: dict, every: dict[str, dict]) -> tuple[str, dict, int]:
    """The packet for a group, its key entry, and how many verses have no text."""
    lid = f"glossary/{group['id']}"
    missing = 0
    front = [
        f"# Review packet | 审课材料：{lid}",
        "",
        "Follow `.claude/skills/review-lesson/SKILL.md`, section “A glossary group”. There is no quiz. "
        "List the id of every entry you have read under `reviewed`.",
        "",
        "You may open the pages the entries link to, and only these. Paths start at the repository root.",
        "",
        f"## {group['title']}",
        "",
        *([*map(_from_root, group["intro"]), ""] if group["intro"] else []),
        f"Entries in this packet: {len(group['entries'])}",
        "",
    ]
    for e in group["entries"]:
        front += [f"### {e['title']}", "", f"Entry id: `{e['id']}`", "", "Definition:", ""]
        front += [f"- {_from_root(x)}" for x in e["lines"][:2]]
        if e["lines"][2:]:
            front += ["", "Rest of the entry:", ""] + [f"- {_from_root(x)}" for x in e["lines"][2:]]
        verses, n = verse_lines(cited("\n".join(e["lines"])))
        missing += n
        front += ["", "Verses the entry names:", "", *(verses or ["- (none)"]), ""]
        card = words.get(e["id"]) or {}
        if card:
            front += ["Word card:", ""]
        if card.get("verse"):
            verses, n = verse_lines(bible.expand(str(card["verse"])))
            missing += n
            front += [f"- Example verse: {x[2:]}" for x in verses]
        for other in card.get("confuse") or []:
            o = every[other]
            front.append(f"- Easy to mix up with {o['title']}: {' / '.join(map(_from_root, o['lines'][:2]))}")
        if card.get("situation"):
            front.append(f"- Question that asks for the word in the reader's own words: {both(card['situation'])}")
        if card:
            front.append("")
    return "\n".join(front) + "\n", {"quiz": {}, "entries": [e["id"] for e in group["entries"]]}, missing


def _at(sha: str, rel: str) -> str:
    """A file as it was at a commit; empty when it was not there."""
    return subprocess.run(["git", "show", f"{sha}:{rel}"], cwd=APP.parent, capture_output=True, text=True, encoding="utf-8").stdout


def only_changed(groups: list[dict], words: dict, old_groups: list[dict], old_words: dict) -> list[dict]:
    """Entries whose text or word card is new or different. A group with a new introduction stays, even with no entries."""
    old = {e["id"]: e for g in old_groups for e in g["entries"]}
    old_intro = {g["id"]: (g["title"], g["intro"]) for g in old_groups}
    out = []
    for g in groups:
        entries = [e for e in g["entries"] if e != old.get(e["id"]) or words.get(e["id"]) != old_words.get(e["id"])]
        if entries or old_intro.get(g["id"]) != (g["title"], g["intro"]):
            out.append({**g, "entries": entries})
    return out


def load_glossary() -> tuple[list[dict], dict]:
    root = APP.parent
    return (glossary_groups((root / GLOSSARY).read_text(encoding="utf-8")),
            yaml.safe_load((root / WORDS).read_text(encoding="utf-8")) or {})


def list_groups(args) -> int:
    groups, words = load_glossary()
    for g in groups:
        cards = sum(1 for e in g["entries"] if e["id"] in words)
        print(f"{g['id']}: {len(g['entries'])} entries, {cards} with card extras: {g['title']}")
    print(f"groups: {len(groups)}, entries: {sum(len(g['entries']) for g in groups)}")
    return 0


def make_glossary(args) -> int:
    groups, words = load_glossary()
    every = {e["id"]: e for g in groups for e in g["entries"]}
    unknown = [x for x in args.glossary if x != "all" and x not in {g["id"] for g in groups}]
    if unknown:
        raise SystemExit(f"not a glossary group: {', '.join(unknown)}. Groups: all, {', '.join(g['id'] for g in groups)}")
    if "all" not in args.glossary:
        groups = [g for g in groups if g["id"] in args.glossary]
    if args.changed:
        base = subprocess.run(["git", "merge-base", args.changed, "HEAD"], cwd=APP.parent, check=True,
                              capture_output=True, text=True).stdout.strip()
        old_groups = glossary_groups(_at(base, GLOSSARY))
        deleted = [e["id"] for g in old_groups if "all" in args.glossary or g["id"] in args.glossary
                   for e in g["entries"] if e["id"] not in every]
        groups = only_changed(groups, words, old_groups, yaml.safe_load(_at(base, WORDS)) or {})
    else:
        deleted = []
    bible.enable_sources()
    out = Path(args.out)
    start_folder(out)
    keys, missing = {}, 0
    for g in groups:
        front, key, n = build_glossary(g, words, every)
        lid = f"glossary/{g['id']}"
        (out / f"{flat(lid)}.md").write_text(front, encoding="utf-8")
        keys[lid] = key
        missing += n
    (out / "key.json").write_text(json.dumps(keys, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (out / "SCHEMA.txt").write_text(GLOSSARY_SCHEMA + "\n", encoding="utf-8")
    print(f"packets: {len(groups)} in {out}, entries: {sum(len(g['entries']) for g in groups)}")
    if deleted:
        print(f"deleted entries: {', '.join(deleted)}")
    if missing:
        print(f"verses without text: {missing}; run fetch_sources.py and make the packets again")
    return 0


def make(args) -> int:
    if args.glossary:
        if args.files or args.unit:
            raise SystemExit("--glossary does not go with lesson files or --unit")
        return make_glossary(args)
    if args.files:
        paths = [Path(f) for f in args.files]
    elif args.changed:
        paths = changed_lessons(args.changed)
    else:
        pool = all_lessons()
        if args.unit:
            pool = [p for p in pool if split(p)[0].get("unit") in args.unit]
        paths = sorted(random.Random(args.seed).sample(pool, min(args.sample, len(pool))))
    out = Path(args.out)
    write_packets(paths, out)
    print(f"packets: {len(paths)} in {out}")
    return 0


def norm(a):
    if isinstance(a, str):
        return a.strip().upper()
    if isinstance(a, list):
        return [str(x).strip().upper() for x in a]
    if isinstance(a, dict):
        return {str(k): str(v).strip().upper() for k, v in a.items()}
    return a


def grade_one(lid: str, key: dict, found: dict | None) -> dict:
    """Problems with the hand-in itself, quiz keys the reviewer disagrees with, and the findings."""
    out = {"lesson": lid, "invalid": [], "key_disagreements": [], "findings": []}
    if found is None:
        out["invalid"].append("no findings file")
        return out
    if not isinstance(found, dict):
        out["invalid"].append("the findings file is not a JSON object")
        return out
    glossary = "entries" in key
    lists = {}
    for field in ("findings", "reviewed") if glossary else ("findings",):
        value = found.get(field, None if glossary else [])
        if not isinstance(value, list):
            out["invalid"].append(f"{field} must be a list")
            value = []
        lists[field] = value
    answers = found.get("answers") or {}
    if not isinstance(answers, dict):
        out["invalid"].append("answers must be an object")
        answers = {}
    for n, entry in key["quiz"].items():
        if n not in answers:
            out["invalid"].append(f"question {n} not answered")
        elif norm(answers[n]) != norm(entry["answer"]):
            out["key_disagreements"].append({"question": int(n), "reviewer": answers[n], "key": entry["answer"]})
    unread = [e for e in key.get("entries") or [] if e not in lists["reviewed"]]
    if unread:
        out["invalid"].append(f"entries not listed under reviewed: {', '.join(unread)}")
    for f in lists["findings"]:
        if not isinstance(f, dict):
            out["invalid"].append(f"finding is not an object: {json.dumps(f, ensure_ascii=False)[:80]}")
        elif glossary and f.get("kind") == "quiz":
            out["invalid"].append(f"a glossary group has no quiz: {json.dumps(f, ensure_ascii=False)[:80]}")
        elif f.get("kind") not in KINDS or f.get("severity") not in SEVERITIES or not f.get("problem"):
            out["invalid"].append(f"finding needs kind, severity and problem: {json.dumps(f, ensure_ascii=False)[:80]}")
        else:
            out["findings"].append(f)
    return out


def grade_dir(packets: Path) -> list[dict]:
    keys = json.loads((packets / "key.json").read_text(encoding="utf-8"))
    results = []
    for lid, key in keys.items():
        f = packets / "findings" / f"{flat(lid)}.json"
        found = None
        if f.is_file():
            try:
                found = json.loads(f.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                found = None
            except UnicodeDecodeError:
                results.append({"lesson": lid, "invalid": ["the findings file is not UTF-8"], "key_disagreements": [], "findings": []})
                continue
        results.append(grade_one(lid, key, found))
    return results


def failed(r: dict) -> bool:
    return bool(r["invalid"] or r["key_disagreements"] or any(f["severity"] == "error" for f in r["findings"]))


def grade(args) -> int:
    results = grade_dir(Path(args.packets))
    for r in results:
        for msg in r["invalid"]:
            print(f"{r['lesson']}: INVALID {msg}")
        for d in r["key_disagreements"]:
            print(f"{r['lesson']}: KEY question {d['question']}: reviewer {json.dumps(d['reviewer'])}, key {json.dumps(d['key'])}")
        for f in r["findings"]:
            print(f"{r['lesson']}: {f['severity'].upper()} [{f['kind']}] {f.get('where', '')}: {f['problem']}")
    bad = [r for r in results if failed(r)]
    errors = sum(1 for r in results for f in r["findings"] if f["severity"] == "error")
    warns = sum(1 for r in results for f in r["findings"] if f["severity"] == "warn")
    keys = sum(len(r["key_disagreements"]) for r in results)
    print(f"lessons: {len(results)}, clean: {len(results) - len(bad)}, key disagreements: {keys}, errors: {errors}, warnings: {warns}")
    if args.json:
        Path(args.json).write_text(json.dumps(results, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 1 if bad else 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("make")
    m.add_argument("--out", required=True)
    m.add_argument("--sample", type=int, default=20)
    m.add_argument("--seed", type=int, default=0)
    m.add_argument("--unit", action="append", help="sample only from this unit id (repeatable)")
    m.add_argument("--changed", metavar="REF")
    m.add_argument("--glossary", action="append", metavar="GROUP",
                   help="a glossary group id from `groups`, or all (repeatable); with --changed, only changed entries")
    m.add_argument("files", nargs="*")
    m.set_defaults(fn=make)
    sub.add_parser("groups", help="list the glossary groups").set_defaults(fn=list_groups)
    g = sub.add_parser("grade")
    g.add_argument("--packets", required=True)
    g.add_argument("--json", help="also write the results to this file")
    g.set_defaults(fn=grade)
    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    raise SystemExit(main())

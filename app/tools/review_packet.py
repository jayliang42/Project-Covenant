"""Build blind review packets for lessons and grade what a reviewer hands back.

    python3 app/tools/review_packet.py make --out DIR FILE...          # named lessons
    python3 app/tools/review_packet.py make --out DIR --sample 20      # a random sample
    python3 app/tools/review_packet.py make --out DIR --changed main   # lessons changed since a ref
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
"""
from __future__ import annotations

import argparse
import hashlib
import json
import random
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bible  # noqa: E402
import lesson_rules  # noqa: E402

APP = Path(__file__).resolve().parents[1]
ROOT = APP / "src" / "content" / "lessons"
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


def write_packets(paths: list[Path], out: Path, root: Path = ROOT) -> None:
    (out / "findings").mkdir(parents=True, exist_ok=True)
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


def make(args) -> int:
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
    answers = found.get("answers") or {}
    for n, entry in key["quiz"].items():
        if n not in answers:
            out["invalid"].append(f"question {n} not answered")
        elif norm(answers[n]) != norm(entry["answer"]):
            out["key_disagreements"].append({"question": int(n), "reviewer": answers[n], "key": entry["answer"]})
    for f in found.get("findings") or []:
        if f.get("kind") not in KINDS or f.get("severity") not in SEVERITIES or not f.get("problem"):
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
    m.add_argument("files", nargs="*")
    m.set_defaults(fn=make)
    g = sub.add_parser("grade")
    g.add_argument("--packets", required=True)
    g.add_argument("--json", help="also write the results to this file")
    g.set_defaults(fn=grade)
    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    raise SystemExit(main())

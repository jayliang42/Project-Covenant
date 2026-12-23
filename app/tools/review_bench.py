"""Measure the lesson reviewer: plant known errors in copies of real lessons and count how many it finds.

    python3 app/tools/review_bench.py make --out DIR --planted FILE [--cases 12] [--seed 1]
    python3 app/tools/review_bench.py score --packets DIR --planted FILE
    python3 app/tools/review_bench.py templates      # list the hand-written errors that no longer fit

`make` copies lessons to a temporary folder, changes one thing in most of them,
and writes ordinary review packets to DIR. FILE records what was changed; keep it where the
reviewer cannot read it. The lessons in the repository are not touched.

Planted errors, all of a kind the scripts in this folder do not catch:

    key      a multiple-choice question is keyed to a wrong option
    verse    a statement in the body is moved to a verse that does not say it (both languages)
    number   a number word in the English differs from the Chinese beside it
    name     a person or place in one paragraph is replaced by another (both languages)
    explain  the explanation of a question argues against its key (both languages)
    both     a wrong option is replaced by a second right one (both languages)
    view     the view of one tradition is written as the view of all Christians (both languages)
    date     a date in a history lesson is wrong (both languages)
    control  nothing is changed

The first four are made by rule from any chapter-reading lesson. The last four errors need
judgment, so they are written by hand in bench_templates.py, each for one lesson. `make` picks
among them by seed. It skips and prints a template whose lesson no longer has the expected words,
uses another of the same kind, and stops only when a kind has none left.
Every second control is a topical lesson, so that a topical lesson is not a sign of an error.

`score` reads the reviewer's findings. A planted error counts as found when the reviewer files
an error-level finding of a matching kind. For `key` and `both`, an answer that differs from the
key of the planted question also counts, because `grade` then sends a person or agent back to
that question. Read the flags on control lessons by hand: they are either false alarms or real
problems in the lesson.
This needs app/tools/.sources/ (python3 app/tools/fetch_sources.py).
"""
from __future__ import annotations

import argparse
import copy
import json
import random
import re
import sys
import tempfile
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bench_templates  # noqa: E402
import bible  # noqa: E402
import lesson_rules  # noqa: E402
import review_packet as rp  # noqa: E402

TEMPLATE_KINDS = ("explain", "both", "view", "date")
KINDS = (*TEMPLATE_KINDS, "key", "verse", "number", "name", "control")
MATCHING = {
    "verse": {"scripture", "fact", "zh-en"}, "number": {"zh-en", "scripture", "fact"}, "name": {"scripture", "fact", "zh-en"},
    "explain": {"quiz", "scripture", "fact"}, "both": {"quiz"}, "view": {"tone", "fact", "scripture"}, "date": {"fact"},
}
NUMBERS = [("两", "two"), ("三", "three"), ("四", "four"), ("五", "five"), ("六", "six"), ("七", "seven"), ("十", "ten")]
COUNTERS = "天年次个日人倍件段步样只座位"
NAMES = [
    ("彼得", "Peter", "约翰", "John"), ("摩西", "Moses", "亚伦", "Aaron"), ("保罗", "Paul", "巴拿巴", "Barnabas"),
    ("大卫", "David", "所罗门", "Solomon"), ("亚伯拉罕", "Abraham", "以撒", "Isaac"),
    ("耶路撒冷", "Jerusalem", "伯利恒", "Bethlehem"), ("以利亚", "Elijah", "以利沙", "Elisha"),
    ("扫罗", "Saul", "约拿单", "Jonathan"), ("约书亚", "Joshua", "迦勒", "Caleb"),
]


def pairs(body: str) -> list[tuple[int, str, str]]:
    """(line index of the Chinese line, Chinese line, English line) for each paragraph pair."""
    lines = body.split("\n")
    return [(i, lines[i], lines[i + 1]) for i in range(len(lines) - 1)
            if lines[i].endswith("<br>") and not lines[i].startswith("#") and lines[i + 1].strip()]


def put(body: str, i: int, zh: str, en: str) -> str:
    lines = body.split("\n")
    lines[i], lines[i + 1] = zh, en
    return "\n".join(lines)


def plant_key(fm: dict, body: str, rng: random.Random):
    choice = [n for n, q in enumerate(fm.get("check") or []) if q.get("type", "choice") == "choice" and len(q.get("options") or []) >= 3]
    if not choice:
        return None
    n = rng.choice(choice)
    q = fm["check"][n]
    old = int(q.get("answer", 0))
    new = rng.choice([k for k in range(len(q["options"])) if k != old])
    text = yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=10000)
    fm2 = yaml.safe_load(text)
    fm2["check"][n]["answer"] = new
    return fm2, body, {"question": n + 1, "was": old, "now": new}


def plant_verse(fm: dict, body: str, rng: random.Random):
    sc = lesson_rules.scope(fm)
    if not sc or sc[1] != sc[2]:
        return None
    last = lesson_rules.verse_counts()[sc[0]][sc[1] - 1]
    found = []
    for i, zh, en in pairs(body):
        for m in re.finditer(r"（(\d+) 节）", zh):
            v = int(m.group(1))
            if len(re.findall(rf"\(verse {v}\)", en)) == 1 and zh.count(m.group(0)) == 1:
                found.append((i, zh, en, v))
    rng.shuffle(found)
    for i, zh, en, v in found:
        others = [w for w in range(1, last + 1) if abs(w - v) >= 4]
        if others:
            w = rng.choice(others)
            return fm, put(body, i, zh.replace(f"（{v} 节）", f"（{w} 节）"), en.replace(f"(verse {v})", f"(verse {w})")), {"was": v, "now": w}
    return None


def plant_number(fm: dict, body: str, rng: random.Random):
    found = []
    for i, zh, en in pairs(body):
        for han, word in NUMBERS:
            if re.search(rf"(?<![一二三四五六七八九十百千第]){han}[{COUNTERS}]", zh) and len(re.findall(rf"\b{word}\b", en)) == 1:
                found.append((i, zh, en, word))
    if not found:
        return None
    i, zh, en, word = rng.choice(found)
    new = rng.choice([w for _, w in NUMBERS if w != word])
    return fm, put(body, i, zh, re.sub(rf"\b{word}\b", new, en)), {"was": word, "now": new}


def plant_name(fm: dict, body: str, rng: random.Random):
    found = []
    for i, zh, en in pairs(body):
        for a_zh, a_en, b_zh, b_en in NAMES:
            if a_zh in zh and re.search(rf"\b{a_en}\b", en) and b_zh not in zh and b_en not in en:
                found.append((i, zh, en, a_zh, a_en, b_zh, b_en))
    if not found:
        return None
    i, zh, en, a_zh, a_en, b_zh, b_en = rng.choice(found)
    return fm, put(body, i, zh.replace(a_zh, b_zh, 1), re.sub(rf"\b{a_en}\b", b_en, en, count=1)), {"was": a_en, "now": b_en}


class TemplateError(Exception):
    """A template no longer fits its lesson, or there are not enough templates."""


def lesson_text(fm: dict, body: str) -> str:
    return yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=10**6) + "\n" + body


def apply_template(t: dict, fm: dict, body: str):
    """A changed copy of the lesson, or TemplateError when its text is no longer what the template expects."""
    def stop(why: str):
        raise TemplateError(f"{t['kind']} template for {t['lesson']}: {why}. "
                            "Read the lesson again, then correct or drop the template in app/tools/bench_templates.py.")

    fm2 = copy.deepcopy(fm)
    detail = {"was": t["old"][1], "now": t["new"][1], "note": t["note"]}
    if t["where"] == "body":
        for old in t["old"]:
            if body.count(old) != 1:
                stop(f"expected once in the body, found {body.count(old)} times: {old}")
        body = body.replace(t["old"][0], t["new"][0]).replace(t["old"][1], t["new"][1])
    else:
        field, n, *rest = t["where"]
        try:
            q = fm2["check"][n]
            box, slot = (q, "explain") if field == "explain" else (q["options"], rest[0])
            now = (box[slot]["zh"], box[slot]["en"])
        except (KeyError, IndexError, TypeError):
            stop(f"question {n + 1} has no such {field}")
        if now != t["old"]:
            stop(f"the {field} of question {n + 1} has changed: {now[1]}")
        if field == "option" and int(q.get("answer", 0)) == rest[0]:
            stop(f"question {n + 1} is now keyed to the option the template replaces")
        box[slot] = {"zh": t["new"][0], "en": t["new"][1]}
        detail["question"] = n + 1
    text = lesson_text(fm2, body)
    for words in t["proof"]:
        if words not in text:
            stop(f"the words that show the error are gone: {words}")
    return fm2, body, detail


def fit(t: dict):
    """(lesson path, changed front matter, changed body, detail), or TemplateError when the template is stale."""
    path = rp.ROOT / f"{t['lesson']}.md"
    if not path.is_file():
        raise TemplateError(f"{t['kind']} template for {t['lesson']}: the lesson file is gone")
    return (path, *apply_template(t, *rp.split(path)))


def plant_template(kind: str, rng: random.Random, used: set[str], stale: set[str]):
    """An unused template of this kind, applied. A stale one is printed, added to `stale` and passed over."""
    while True:
        free = [t for t in bench_templates.TEMPLATES if t["kind"] == kind and t["lesson"] not in used | stale]
        if not free:
            raise TemplateError(f"no usable {kind} template is left: ask for fewer cases, or correct or add templates")
        t = rng.choice(free)
        try:
            return fit(t)
        except TemplateError as e:
            print(f"skipped: {e}")
            stale.add(t["lesson"])


def templates(args) -> int:
    """List the stale templates. Lessons change often, so this is a report and always exits with 0."""
    stale = 0
    for t in bench_templates.TEMPLATES:
        try:
            fit(t)
        except TemplateError as e:
            stale += 1
            print(f"stale: {e}")
    print(f"templates: {len(bench_templates.TEMPLATES)}, stale: {stale}")
    return 0


PLANT = {"key": plant_key, "verse": plant_verse, "number": plant_number, "name": plant_name,
         "control": lambda fm, body, rng: (fm, body, {})}


def plan(cases: int) -> list[str]:
    """Which kind each case is: about one control in four, the rest spread evenly."""
    controls = max(1, cases // 4)
    kinds = [k for k in KINDS if k != "control"]
    return [kinds[n % len(kinds)] for n in range(cases - controls)] + ["control"] * controls


def make(args) -> int:
    if not bible.enable_sources():
        print("needs app/tools/.sources/: run python3 app/tools/fetch_sources.py")
        return 2
    rng = random.Random(args.seed)
    reserved = {t["lesson"] for t in bench_templates.TEMPLATES}
    pool, topical = [], []
    for p in rp.all_lessons():
        chapter = lesson_rules.is_chapter_lesson(rp.split(p)[0])
        if rp.lesson_id(p) not in reserved:
            if chapter:
                pool.append(p)
        elif not chapter:
            topical.append(p)
    rng.shuffle(pool)
    rng.shuffle(topical)
    tmp = Path(tempfile.mkdtemp(prefix="review-bench-"))
    planted, written, controls = {}, [], 0
    stale: set[str] = set()

    def add(p: Path, kind: str, fm: dict, body: str, detail: dict) -> None:
        lid = rp.lesson_id(p)
        target = tmp / f"{lid}.md"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text("---\n" + yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=10000) + "---\n" + body, encoding="utf-8")
        planted[lid] = {"kind": kind, **detail}
        written.append(target)

    for kind in plan(args.cases):
        if kind in TEMPLATE_KINDS:
            try:
                p, fm, body, detail = plant_template(kind, rng, set(planted), stale)
            except TemplateError as e:
                print(e)
                return 2
            add(p, kind, fm, body, detail)
            continue
        source = pool
        if kind == "control":
            controls += 1
            spare = [p for p in topical if rp.lesson_id(p) not in planted]
            if controls % 2 == 0 and spare:
                source = spare
        for p in list(source):
            got = PLANT[kind](*rp.split(p), rng)
            if got is None:
                continue
            source.remove(p)
            add(p, kind, *got)
            break
    rng.shuffle(written)
    rp.write_packets(written, Path(args.out), root=tmp)
    Path(args.planted).write_text(json.dumps(planted, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"cases: {len(written)} in {args.out}; planted errors recorded in {args.planted}")
    return 0


def caught(plant: dict, result: dict) -> bool:
    if plant["kind"] in ("key", "both") and any(d["question"] == plant["question"] for d in result["key_disagreements"]):
        return True
    if plant["kind"] == "key":
        return False
    return any(f["severity"] == "error" and f["kind"] in MATCHING[plant["kind"]] for f in result["findings"])


def tally(planted: dict, results: list[dict]) -> dict:
    by = {r["lesson"]: r for r in results}
    out = {"kinds": {}, "missed": [], "control_flags": [], "invalid": []}
    for lid, plant in planted.items():
        r = by.get(lid) or {"invalid": ["no result"], "key_disagreements": [], "findings": []}
        if r["invalid"]:
            out["invalid"].append(lid)
        kind = plant["kind"]
        if kind == "control":
            if rp.failed(r) and not r["invalid"]:
                out["control_flags"].append(lid)
            continue
        row = out["kinds"].setdefault(kind, {"found": 0, "planted": 0})
        row["planted"] += 1
        if caught(plant, r):
            row["found"] += 1
        else:
            out["missed"].append(lid)
    out["found"] = sum(r["found"] for r in out["kinds"].values())
    out["planted"] = sum(r["planted"] for r in out["kinds"].values())
    out["controls"] = sum(1 for p in planted.values() if p["kind"] == "control")
    return out


def score(args) -> int:
    planted = json.loads(Path(args.planted).read_text(encoding="utf-8"))
    t = tally(planted, rp.grade_dir(Path(args.packets)))
    for kind, row in t["kinds"].items():
        print(f"{kind}: found {row['found']} of {row['planted']}")
    print(f"found {t['found']} of {t['planted']} planted errors")
    print(f"control lessons flagged: {len(t['control_flags'])} of {t['controls']} {t['control_flags']}")
    if t["missed"]:
        print("missed:", ", ".join(t["missed"]))
    if t["invalid"]:
        print("invalid hand-ins:", ", ".join(t["invalid"]))
    if args.json:
        Path(args.json).write_text(json.dumps(t, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("make")
    m.add_argument("--out", required=True)
    m.add_argument("--planted", required=True)
    m.add_argument("--cases", type=int, default=12)
    m.add_argument("--seed", type=int, default=1)
    m.set_defaults(fn=make)
    s = sub.add_parser("score")
    s.add_argument("--packets", required=True)
    s.add_argument("--planted", required=True)
    s.add_argument("--json")
    s.set_defaults(fn=score)
    t = sub.add_parser("templates")
    t.set_defaults(fn=templates)
    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    raise SystemExit(main())

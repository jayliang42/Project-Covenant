"""Measure the lesson reviewer: plant known errors in copies of real lessons and count how many it finds.

    python3 app/tools/review_bench.py make --out DIR --planted FILE [--cases 12] [--seed 1]
    python3 app/tools/review_bench.py score --packets DIR --planted FILE

`make` copies chapter-reading lessons to a temporary folder, changes one thing in most of them,
and writes ordinary review packets to DIR. FILE records what was changed; keep it where the
reviewer cannot read it. The lessons in the repository are not touched.

Planted errors, all of a kind the scripts in this folder do not catch:

    key      a multiple-choice question is keyed to a wrong option
    verse    a statement in the body is moved to a verse that does not say it (both languages)
    number   a number word in the English differs from the Chinese beside it
    name     a person or place in one paragraph is replaced by another (both languages)
    control  nothing is changed

`score` reads the reviewer's findings. A planted error counts as found when the reviewer
disagrees with the wrong key, or files an error-level finding of a matching kind. Read the
flags on control lessons by hand: they are either false alarms or real problems in the lesson.
This needs app/tools/.sources/ (python3 app/tools/fetch_sources.py).
"""
from __future__ import annotations

import argparse
import json
import random
import re
import sys
import tempfile
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bible  # noqa: E402
import lesson_rules  # noqa: E402
import review_packet as rp  # noqa: E402

KINDS = ("key", "verse", "number", "name", "control")
MATCHING = {"verse": {"scripture", "fact", "zh-en"}, "number": {"zh-en", "scripture", "fact"}, "name": {"scripture", "fact", "zh-en"}}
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
    pool = [p for p in rp.all_lessons() if lesson_rules.is_chapter_lesson(rp.split(p)[0])]
    rng.shuffle(pool)
    tmp = Path(tempfile.mkdtemp(prefix="review-bench-"))
    planted, written = {}, []
    for kind in plan(args.cases):
        for p in list(pool):
            fm, body = rp.split(p)
            got = PLANT[kind](fm, body, rng)
            if got is None:
                continue
            pool.remove(p)
            fm2, body2, detail = got
            lid = rp.lesson_id(p)
            target = tmp / f"{lid}.md"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text("---\n" + yaml.safe_dump(fm2, allow_unicode=True, sort_keys=False, width=10000) + "---\n" + body2, encoding="utf-8")
            planted[lid] = {"kind": kind, **detail}
            written.append(target)
            break
    rng.shuffle(written)
    rp.write_packets(written, Path(args.out), root=tmp)
    Path(args.planted).write_text(json.dumps(planted, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"cases: {len(written)} in {args.out}; planted errors recorded in {args.planted}")
    return 0


def caught(plant: dict, result: dict) -> bool:
    if plant["kind"] == "key":
        return any(d["question"] == plant["question"] for d in result["key_disagreements"])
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
    args = ap.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    raise SystemExit(main())

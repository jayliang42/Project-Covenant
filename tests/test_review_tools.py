"""Review packets and the reviewer benchmark (app/tools/review_packet.py, review_bench.py)."""
from __future__ import annotations

import random
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app" / "tools"))
import review_bench as bench  # noqa: E402
import review_packet as rp  # noqa: E402

LESSON = """---
title:
  zh: "读马可福音 10 章：小孩子和富有的人"
  en: "Reading Mark 10: children and a rich man"
summary: { zh: "耶稣接待小孩子。", en: "Jesus welcomes children." }
unit: read-mark
order: 1
scripture:
  - ref: 可 10:14
    refEn: Mark 10:14
check:
  - q: { zh: "谁来问休妻的事？", en: "Who asks about divorce?" }
    options:
      - { zh: "法利赛人", en: "The Pharisees" }
      - { zh: "撒都该人", en: "The Sadducees" }
      - { zh: "希律党人", en: "The Herodians" }
    answer: 0
    explain: { zh: "一节到二节写的是法利赛人来试探耶稣。", en: "Verses 1-2 say the Pharisees came to test him." }
  - type: order
    q: { zh: "排好先后。", en: "Put in order." }
    items:
      - { zh: "休妻", en: "Divorce" }
      - { zh: "小孩子", en: "Children" }
      - { zh: "富有的人", en: "The rich man" }
  - type: match
    q: { zh: "配对。", en: "Match." }
    pairs:
      - left: { zh: "雅各", en: "James" }
        right: { zh: "求坐在右边", en: "Asks for a seat" }
      - left: { zh: "巴底买", en: "Bartimaeus" }
        right: { zh: "求能看见", en: "Asks to see" }
---

## 小孩子（13–16 节） | Children (verses 13–16)

彼得和门徒等了三天，耶稣就恼怒（14 节）。<br>
Peter and the disciples waited three days, and Jesus was indignant (verse 14).
"""


def write(root: Path) -> Path:
    path = root / "deeper" / "1-mark-10.md"
    path.parent.mkdir(parents=True)
    path.write_text(LESSON, encoding="utf-8")
    return path


class Packet(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.path = write(self.tmp)
        self.front, self.after, self.key = rp.build(self.path, self.tmp)

    def test_front_has_no_key_or_explanation(self):
        self.assertNotIn("answer", self.front.split("## Quiz")[1].lower().replace("answer with", ""))
        self.assertNotIn("Verses 1-2 say", self.front)
        self.assertIn("Verses 1-2 say", self.after)

    def test_key_follows_the_shuffle(self):
        letter = self.key["quiz"]["1"]["answer"]
        self.assertIn(f"- {letter}. 法利赛人 / The Pharisees", self.front)
        order = self.key["quiz"]["2"]["answer"]
        shown = {line[2]: line for line in self.front.split("### 2.")[1].split("### 3.")[0].splitlines() if line.startswith("- ")}
        self.assertEqual([shown[x].split(". ", 1)[1].split(" / ")[1] for x in order], ["Divorce", "Children", "The rich man"])
        match = self.key["quiz"]["3"]["answer"]
        self.assertIn(f"- {match['2']}. 求能看见 / Asks to see", self.front)

    def test_sources_note_only_when_the_lesson_lists_sources(self):
        self.assertNotIn("You may open these sources", self.front)
        path = self.tmp / "deeper" / "2-with-sources.md"
        path.write_text(LESSON.replace("unit: read-mark", "unit: read-mark\nsources:\n  - title: A reference\n    url: https://example.org/a"), encoding="utf-8")
        front = rp.build(path, self.tmp)[0]
        self.assertIn("You may open these sources, and only these", front)
        self.assertIn("https://example.org/a", front)

    def test_shuffle_is_stable(self):
        self.assertEqual(rp.build(self.path, self.tmp)[0], self.front)

    def test_grade_compares_answers_and_checks_findings(self):
        right = {n: e["answer"] for n, e in self.key["quiz"].items()}
        clean = rp.grade_one("deeper/1-mark-10", self.key, {"answers": right, "findings": []})
        self.assertFalse(rp.failed(clean))
        wrong = dict(right, **{"1": next(x for x in "ABC" if x != right["1"])})
        r = rp.grade_one("deeper/1-mark-10", self.key, {"answers": wrong, "findings": [
            {"kind": "zh-en", "severity": "warn", "problem": "p"}, {"kind": "nonsense", "severity": "error", "problem": "p"}]})
        self.assertEqual([d["question"] for d in r["key_disagreements"]], [1])
        self.assertEqual(len(r["findings"]), 1)
        self.assertEqual(len(r["invalid"]), 1)
        self.assertTrue(rp.failed(r))
        self.assertTrue(rp.failed(rp.grade_one("deeper/1-mark-10", self.key, None)))

    def test_lowercase_and_spaces_in_answers_are_accepted(self):
        loose = {"1": " " + self.key["quiz"]["1"]["answer"].lower(), "2": [x.lower() for x in self.key["quiz"]["2"]["answer"]],
                 "3": {k: v.upper() for k, v in self.key["quiz"]["3"]["answer"].items()}}
        self.assertFalse(rp.failed(rp.grade_one("x", self.key, {"answers": loose})))


class Bench(unittest.TestCase):
    def setUp(self):
        self.fm, self.body = rp.split(write(Path(tempfile.mkdtemp())))

    def test_plan_keeps_controls(self):
        kinds = bench.plan(12)
        self.assertEqual(len(kinds), 12)
        self.assertEqual(kinds.count("control"), 3)
        self.assertEqual({k for k in kinds}, set(bench.KINDS))

    def test_key_error_changes_only_the_answer(self):
        fm, body, detail = bench.plant_key(self.fm, self.body, random.Random(1))
        self.assertEqual(body, self.body)
        self.assertNotEqual(fm["check"][0]["answer"], 0)
        self.assertEqual(detail["question"], 1)
        self.assertEqual(self.fm["check"][0]["answer"], 0)

    def test_verse_error_moves_both_languages(self):
        _, body, detail = bench.plant_verse(self.fm, self.body, random.Random(1))
        self.assertIn(f"（{detail['now']} 节）", body)
        self.assertIn(f"(verse {detail['now']})", body)
        self.assertGreaterEqual(abs(detail["now"] - 14), 4)

    def test_number_error_changes_english_only(self):
        _, body, detail = bench.plant_number(self.fm, self.body, random.Random(1))
        self.assertIn("三天", body)
        self.assertNotIn("three days", body)
        self.assertEqual(detail["was"], "three")

    def test_name_error_changes_both_languages(self):
        _, body, _ = bench.plant_name(self.fm, self.body, random.Random(1))
        self.assertIn("约翰和门徒", body)
        self.assertIn("John and the disciples", body)

    def test_tally(self):
        planted = {"a": {"kind": "key", "question": 2}, "b": {"kind": "name"}, "c": {"kind": "control"}, "d": {"kind": "number"}}
        results = [
            {"lesson": "a", "invalid": [], "key_disagreements": [{"question": 2}], "findings": []},
            {"lesson": "b", "invalid": [], "key_disagreements": [], "findings": [{"kind": "tone", "severity": "error"}]},
            {"lesson": "c", "invalid": [], "key_disagreements": [], "findings": [{"kind": "fact", "severity": "warn"}]},
            {"lesson": "d", "invalid": [], "key_disagreements": [], "findings": [{"kind": "zh-en", "severity": "error"}]},
        ]
        t = bench.tally(planted, results)
        self.assertEqual((t["found"], t["planted"]), (2, 3))
        self.assertEqual(t["missed"], ["b"])
        self.assertEqual(t["control_flags"], [])


if __name__ == "__main__":
    unittest.main()

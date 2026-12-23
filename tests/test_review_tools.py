"""Review packets and the reviewer benchmark (app/tools/review_packet.py, review_bench.py)."""
from __future__ import annotations

import contextlib
import io
import json
import random
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app" / "tools"))
import bench_templates  # noqa: E402
import check_cards  # noqa: E402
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


GLOSSARY = """# Glossary | 词汇表

<a id="glossary-index"></a>
## Find a Word | 查找词语

- [Grace / 恩典](#grace)

<a id="terms-0"></a>
## First Words | 第一组词

An introduction.<br>
一段说明。

<a id="grace"></a>
### Grace | 恩典

Help given freely (John 3:16). See [mercy](#mercy).
白白的帮助（约翰福音 3:16）。见[怜悯](#mercy)。

[Read more | 延伸阅读](../Bible_Timeline/Guide.md#part)

<a id="mercy"></a>
### Mercy | 怜悯

Pity for a person in need.<br>
对有需要的人的同情。

**Read | 阅读：** Genesis 1:1–2; Genesis 1:99 / 创世记 1:1–2；创世记 1:99

<a id="further-study-terms"></a>
## Further Study | 继续研读

<a id="canon"></a>
### Canon | 正典

A list of books.<br>
一份书目。

[Back to First Steps | 返回第一步](../x.md)
"""
WORDS = {"grace": {"verse": "John 3:16", "confuse": ["mercy"], "situation": {"zh": "恩典是什么？", "en": "What is grace?"}},
         "mercy": {"confuse": ["grace"]}}
LOCK = {"John 3:16": ["For God so loved the world", "神爱世人"], "Genesis 1:1": ["In the beginning", "起初"]}


class Glossary(unittest.TestCase):
    def setUp(self):
        for p in (mock.patch.dict(rp.bible._state, {"sources": False, "lock": LOCK}), mock.patch.dict(rp.bible.USED, clear=True)):
            p.start()
            self.addCleanup(p.stop)
        self.groups = rp.glossary_groups(GLOSSARY)
        every = {e["id"]: e for g in self.groups for e in g["entries"]}
        self.front, self.key, self.missing = rp.build_glossary(self.groups[0], WORDS, every)

    def make(self, *argv, groups=None, words=None):
        """Run `make` on the fixture; returns the folder and the printed text."""
        out, text = Path(tempfile.mkdtemp()), io.StringIO()
        with mock.patch.object(rp, "load_glossary", return_value=(groups or self.groups, words or WORDS)), \
                mock.patch.object(rp.bible, "enable_sources", return_value=False), contextlib.redirect_stdout(text):
            self.assertEqual(rp.main(["make", "--out", str(out), *argv]), 0)
        return out, text.getvalue()

    def test_groups_and_entries(self):
        self.assertEqual([(g["id"], [e["id"] for e in g["entries"]]) for g in self.groups],
                         [("terms-0", ["grace", "mercy"]), ("further-study-terms", ["canon"])])
        self.assertEqual(self.groups[1]["entries"][0]["lines"], ["A list of books.", "一份书目。"])

    def test_reads_the_same_words_as_the_card_check(self):
        groups, words = rp.load_glossary()
        ids = [e["id"] for g in groups for e in g["entries"]]
        self.assertEqual(ids, list(check_cards.glossary_terms()))
        self.assertLessEqual(set(words), set(ids))
        self.assertTrue(all(len(e["lines"]) >= 2 for g in groups for e in g["entries"]))

    def test_packet_shows_both_languages_verses_links_and_card(self):
        for text in ("### Grace | 恩典", "- Help given freely (John 3:16). See [mercy](Glossary/README.md#mercy).", "- 白白的帮助",
                     "- John 3:16 神爱世人 / For God so loved the world", "(Bible_Timeline/Guide.md#part)",
                     "- Example verse: John 3:16", "- Easy to mix up with Mercy | 怜悯: Pity for a person in need. / 对有需要的人的同情。",
                     "恩典是什么？ / What is grace?", "An introduction."):
            self.assertIn(text, self.front)
        self.assertNotIn("## Quiz", self.front)

    def test_packet_names_verses_it_cannot_show(self):
        self.assertIn("- Text not in the lock: Genesis 1:2", self.front)
        self.assertIn("- Genesis 1:99 (no such verse)", self.front)
        self.assertEqual(self.missing, 1)

    def test_references_in_running_text(self):
        def refs(text):
            return [f"{n} {c}:{v}" for n, c, v in rp.cited(text)]

        self.assertEqual(refs("1 John 1:9, 1 Peter 3:9; Psalm 2:2, 4"), ["I John 1:9", "I Peter 3:9", "Psalms 2:2", "Psalms 2:4"])
        self.assertEqual(refs("(1 Corinthians 11:23–24)"), ["I Corinthians 11:23", "I Corinthians 11:24"])
        self.assertEqual(refs("[Revelation](John_3:16) and [John 3](a/John 4:1)")[0], "John 3:1")
        chapters = rp.cited("in Matthew 5 to 7, and")
        self.assertEqual((chapters[0], chapters[-1]), (("Matthew", 5, 1), ("Matthew", 7, 29)))
        self.assertEqual(len(rp.cited("Genesis 3 and the broken life")), 24)

    def test_make_and_grade(self):
        out, text = self.make("--glossary", "terms-0")
        self.assertIn("packets: 1 in", text)
        self.assertIn("entries: 2", text)
        self.assertIn("verses without text: 1", text)
        self.assertEqual({p.name for p in out.iterdir()}, {"glossary__terms-0.md", "key.json", "SCHEMA.txt", "findings"})
        findings = out / "findings" / "glossary__terms-0.json"

        def grade(hand_in):
            findings.write_text(json.dumps(hand_in), encoding="utf-8")
            printed = io.StringIO()
            with contextlib.redirect_stdout(printed):
                return rp.main(["grade", "--packets", str(out)]), printed.getvalue()

        self.assertEqual(grade({"reviewed": ["grace", "mercy"], "findings": []})[0], 0)
        status, printed = grade({"reviewed": ["grace"], "findings": []})
        self.assertEqual(status, 1)
        self.assertIn("INVALID entries not listed under reviewed: mercy", printed)
        status, printed = grade({"reviewed": ["grace", "mercy"], "findings": [
            {"kind": "zh-en", "severity": "error", "where": "grace, definition", "problem": "p"}]})
        self.assertEqual(status, 1)
        self.assertIn("glossary/terms-0: ERROR [zh-en] grace, definition: p", printed)

    def test_changed_takes_new_text_and_new_cards(self):
        def ids(groups):
            return [(g["id"], [e["id"] for e in g["entries"]]) for g in groups]

        same = rp.glossary_groups(GLOSSARY)
        self.assertEqual(rp.only_changed(self.groups, WORDS, same, WORDS), [])
        old = rp.glossary_groups(GLOSSARY.replace("Pity for", "Kindness to"))
        self.assertEqual(ids(rp.only_changed(self.groups, WORDS, old, WORDS)), [("terms-0", ["mercy"])])
        self.assertEqual(ids(rp.only_changed(self.groups, WORDS, same, {"mercy": WORDS["mercy"]})), [("terms-0", ["grace"])])
        old = rp.glossary_groups(GLOSSARY.replace("An introduction", "Another"))
        self.assertEqual(ids(rp.only_changed(self.groups, WORDS, old, WORDS)), [("terms-0", [])])

    def repository(self):
        """A repository whose branch left main before main changed `canon`; the working tree has edits not committed."""
        root = Path(tempfile.mkdtemp())
        glossary, words = root / rp.GLOSSARY, root / rp.WORDS
        for p in (glossary, words):
            p.parent.mkdir(parents=True)

        def git(*argv):
            subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t", "-c", "commit.gpgsign=false", *argv],
                           cwd=root, check=True, capture_output=True)

        def commit(text, cards):
            glossary.write_text(text, encoding="utf-8")
            words.write_text(rp.yaml.safe_dump(cards, allow_unicode=True), encoding="utf-8")
            git("add", ".")
            git("commit", "-m", "x")

        old = """
<a id="old-word"></a>
### Old word | 旧词

An old word.<br>
一个旧词。
"""
        start = GLOSSARY.replace('\n<a id="further-study-terms">', old + '\n<a id="further-study-terms">')
        git("init", "-b", "main")
        commit(start, WORDS)
        git("checkout", "-b", "work")
        git("checkout", "main")
        commit(start.replace("A list of books.", "Main says this."), WORDS)
        git("checkout", "work")
        commit(start.replace(old, ""), WORDS)
        glossary.write_text(GLOSSARY.replace("Pity for a person", "Kindness to a person"), encoding="utf-8")
        words.write_text(rp.yaml.safe_dump({**WORDS, "grace": {**WORDS["grace"], "verse": "Genesis 1:1"}}, allow_unicode=True), encoding="utf-8")
        return root

    def make_in(self, root, *argv):
        out, text = root / "out", io.StringIO()
        with mock.patch.object(rp, "APP", root / "app"), mock.patch.object(rp.bible, "enable_sources", return_value=False), \
                contextlib.redirect_stdout(text):
            self.assertEqual(rp.main(["make", "--out", str(out), "--glossary", *argv]), 0)
        return out, text.getvalue()

    def test_make_changed_reads_the_working_tree_and_the_merge_base(self):
        out, printed = self.make_in(self.repository(), "all", "--changed", "main")
        key = json.loads((out / "key.json").read_text(encoding="utf-8"))
        self.assertEqual({k: v["entries"] for k, v in key.items()}, {"glossary/terms-0": ["grace", "mercy"]})
        front = (out / "glossary__terms-0.md").read_text(encoding="utf-8")
        self.assertIn("- Kindness to a person in need.", front)
        self.assertIn("- Example verse: Genesis 1:1", front)
        self.assertIn("deleted entries: old-word\n", printed)

    def test_make_changed_follows_the_ref_and_the_chosen_group(self):
        out, printed = self.make_in(self.repository(), "all", "--changed", "HEAD")
        self.assertNotIn("deleted entries", printed)
        self.assertIn("entries: 2", printed)
        out, printed = self.make_in(self.repository(), "further-study-terms", "--changed", "main")
        self.assertNotIn("deleted entries", printed)
        self.assertIn("packets: 0 in", printed)

    def test_schema_and_missing_card_verse(self):
        out, printed = self.make("--glossary", "terms-0", words={"mercy": {"verse": "Genesis 1:3"}})
        self.assertEqual((out / "SCHEMA.txt").read_text(encoding="utf-8"), rp.GLOSSARY_SCHEMA + "\n")
        self.assertIn("verses without text: 2", printed)

    def test_malformed_hand_ins_are_invalid(self):
        good = {"reviewed": ["grace", "mercy"], "findings": []}
        self.assertFalse(rp.failed(rp.grade_one("g", self.key, good)))
        bad = [{**good, "reviewed": "grace mercy"}, {**good, "reviewed": None}, {"findings": []}, {"reviewed": good["reviewed"]},
               {**good, "findings": None}, {**good, "findings": {}}, {**good, "findings": ["x"]},
               {**good, "findings": [{"kind": "quiz", "severity": "warn", "problem": "p"}]}, [], "x", 3]
        for hand_in in bad:
            with self.subTest(hand_in):
                self.assertTrue(rp.grade_one("g", self.key, hand_in)["invalid"])
        lesson = {"quiz": {}}
        self.assertFalse(rp.failed(rp.grade_one("l", lesson, {"answers": {}})))
        for hand_in in ([], {"findings": {}}, {"findings": "x"}, {"answers": "1B"}, {"findings": [1]}):
            with self.subTest(hand_in):
                self.assertTrue(rp.grade_one("l", lesson, hand_in)["invalid"])

    def test_unreadable_files_do_not_hide_the_other_results(self):
        out = Path(tempfile.mkdtemp())
        (out / "findings").mkdir()
        (out / "key.json").write_text(json.dumps({x: {"quiz": {}} for x in "abcde"}), encoding="utf-8")
        for name, data in {"a": b"", "b": b"not json", "c": b"\xff\xfe{}", "d": b"[]", "e": b'{"findings": []}'}.items():
            (out / "findings" / f"{name}.json").write_bytes(data)
        text = io.StringIO()
        with contextlib.redirect_stdout(text):
            self.assertEqual(rp.main(["grade", "--packets", str(out)]), 1)
        for name in "abcd":
            self.assertIn(f"{name}: INVALID", text.getvalue())
        self.assertIn("lessons: 5, clean: 1,", text.getvalue())

    def test_a_used_folder_is_refused_and_kept(self):
        out, _ = self.make("--glossary", "terms-0")
        before = (out / "key.json").read_bytes()
        lesson = write(Path(tempfile.mkdtemp()))
        for again in (lambda: self.make("--glossary", "all", "--out", str(out)), lambda: rp.write_packets([lesson], out, lesson.parents[1])):
            with self.assertRaises(SystemExit) as stop:
                again()
            self.assertIn("already holds a set of packets", stop.exception.code)
        self.assertEqual((out / "key.json").read_bytes(), before)

    def test_changed_against_head_when_nothing_changed(self):
        text = rp._at("HEAD", rp.GLOSSARY)
        words = rp.yaml.safe_load(rp._at("HEAD", rp.WORDS))
        out, printed = self.make("--glossary", "all", "--changed", "HEAD", groups=rp.glossary_groups(text), words=words)
        self.assertIn("packets: 0 in", printed)
        self.assertEqual(json.loads((out / "key.json").read_text(encoding="utf-8")), {})

    def test_wrong_group_or_mixed_options_stop(self):
        for argv in (["--glossary", "nonsense"], ["--glossary", "terms-0", "--unit", "x"], ["--glossary", "terms-0", "a.md"]):
            with self.subTest(argv), self.assertRaises(SystemExit) as stop:
                self.make(*argv)
            self.assertIsInstance(stop.exception.code, str)


class Bench(unittest.TestCase):
    def setUp(self):
        self.fm, self.body = rp.split(write(Path(tempfile.mkdtemp())))

    def test_plan_keeps_controls(self):
        kinds = bench.plan(12)
        self.assertEqual(len(kinds), 12)
        self.assertEqual(kinds.count("control"), 3)
        self.assertEqual({k for k in kinds}, set(bench.KINDS))
        self.assertEqual([bench.plan(16).count(k) for k in bench.TEMPLATE_KINDS], [2, 2, 2, 2])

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

    def test_tally_of_the_harder_kinds(self):
        def result(lid, **kw):
            return {"lesson": lid, "invalid": [], "key_disagreements": [], "findings": [], **kw}

        def error(kind):
            return [{"kind": kind, "severity": "error"}]

        planted = {"a": {"kind": "both", "question": 1}, "b": {"kind": "both", "question": 1}, "c": {"kind": "explain", "question": 1},
                   "d": {"kind": "explain", "question": 1}, "e": {"kind": "view"}, "f": {"kind": "date"}, "g": {"kind": "date"}}
        t = bench.tally(planted, [
            result("a", key_disagreements=[{"question": 1}]), result("b", key_disagreements=[{"question": 2}]),
            result("c", findings=error("quiz")), result("d", key_disagreements=[{"question": 1}]),
            result("e", findings=error("tone")), result("f", findings=error("fact")),
            result("g", findings=[{"kind": "fact", "severity": "warn"}])])
        self.assertEqual(t["missed"], ["b", "d", "g"])
        self.assertEqual((t["found"], t["planted"]), (4, 7))


def template(kind, n, where, old, new, proof):
    return {"kind": kind, "lesson": f"deeper/{kind}-{n}", "where": where, "old": old, "new": new, "proof": proof, "note": "n"}


def fixture_templates(kind):
    """Three templates of a kind, all written for LESSON."""
    return [template(kind, n, *{
        "explain": (("explain", 0), ("一节到二节写的是法利赛人来试探耶稣。", "Verses 1-2 say the Pharisees came to test him."),
                    ("一节到二节写的是撒都该人来试探耶稣。", "Verses 1-2 say the Sadducees came to test him."), ("法利赛人", "The Pharisees")),
        "both": (("option", 0, 2), ("希律党人", "The Herodians"), ("来试探耶稣的人", "Those who came to test Jesus"), ("法利赛人来试探耶稣", "the Pharisees came to test him")),
        "view": ("body", ("耶稣就恼怒", "Jesus was indignant"), ("所有人就恼怒", "everyone was indignant"), ("三天", "three days")),
        "date": ("body", ("等了三天", "waited three days"), ("等了四天", "waited four days"), ("恼怒", "indignant")),
    }[kind]) for n in range(3)]


class Templates(unittest.TestCase):
    """The template logic, on small lessons written here. Live lessons change, so no test depends on them."""

    def setUp(self):
        self.root = Path(tempfile.mkdtemp())
        self.templates = [t for kind in bench.TEMPLATE_KINDS for t in fixture_templates(kind)]
        for t in self.templates:
            self.save(t["lesson"], LESSON)
        for n in range(8):
            self.save(f"deeper/chapter-{n}", LESSON.replace("unit: read-mark", "unit: read-mark\nstudy: { observe: [] }"))
        for target, name, value in ((rp, "ROOT", self.root), (bench_templates, "TEMPLATES", self.templates),
                                    (bench.bible, "enable_sources", lambda: True), (rp, "passage", lambda fm: ([], "none"))):
            patch = mock.patch.object(target, name, value)
            patch.start()
            self.addCleanup(patch.stop)

    def save(self, lid, text):
        path = self.root / f"{lid}.md"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def first(self, kind):
        return next(t for t in self.templates if t["kind"] == kind)

    def run_tool(self, *argv):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = bench.main([str(a) for a in argv])
        return code, out.getvalue()

    def make(self, seed=5, cases=11):
        tmp = Path(tempfile.mkdtemp())
        code, out = self.run_tool("make", "--out", tmp / "out", "--planted", tmp / "p.json", "--cases", cases, "--seed", seed)
        if code:
            return code, out, None, None
        packets = {p.name: p.read_text(encoding="utf-8") for p in (tmp / "out").iterdir() if p.is_file()}
        return code, out, json.loads((tmp / "p.json").read_text(encoding="utf-8")), packets

    def test_explanation_changes_and_the_quiz_does_not(self):
        fm, body = rp.split(self.root / "deeper/explain-0.md")
        _, fm2, body2, detail = bench.fit(self.first("explain"))
        self.assertEqual((body2, detail["question"]), (body, 1))
        self.assertIn("撒都该人", fm2["check"][0]["explain"]["zh"])
        self.assertIn("Sadducees", fm2["check"][0]["explain"]["en"])
        fm2["check"][0]["explain"] = fm["check"][0]["explain"]
        self.assertEqual(fm2, fm)

    def test_second_right_option_replaces_a_wrong_one(self):
        fm, body = rp.split(self.root / "deeper/both-0.md")
        _, fm2, body2, detail = bench.fit(self.first("both"))
        self.assertEqual((body2, detail["question"], fm2["check"][0]["answer"]), (body, 1, 0))
        self.assertEqual(fm2["check"][0]["options"][2], {"zh": "来试探耶稣的人", "en": "Those who came to test Jesus"})
        fm2["check"][0]["options"][2] = fm["check"][0]["options"][2]
        self.assertEqual(fm2, fm)

    def test_view_and_date_change_both_languages(self):
        for kind in ("view", "date"):
            t = self.first(kind)
            fm, body = rp.split(self.root / f"{t['lesson']}.md")
            _, fm2, body2, _ = bench.fit(t)
            self.assertEqual(fm2, fm)
            self.assertIn(t["new"][0], body2)
            self.assertIn(t["new"][1], body2)
            self.assertEqual(body2.replace(t["new"][0], t["old"][0]).replace(t["new"][1], t["old"][1]), body)

    def test_stale_templates_are_recognized(self):
        cases = {
            "explain": ("Verses 1-2 say", "Verse 2 says", "has changed"),
            "both": ("answer: 0", "answer: 2", "now keyed"),
            "view": ("Jesus was indignant", "Jesus was angry", "found 0 times"),
            "date": ("indignant", "angry", "words that show the error are gone"),
        }
        for kind, (old, new, why) in cases.items():
            t = self.first(kind)
            self.save(t["lesson"], LESSON.replace(old, new))
            with self.subTest(kind), self.assertRaisesRegex(bench.TemplateError, f"{t['lesson']}.*{why}"):
                bench.fit(t)
        (self.root / "deeper/date-1.md").unlink()
        with self.assertRaisesRegex(bench.TemplateError, "file is gone"):
            bench.fit(self.templates[-2])

    def test_same_seed_same_packets_and_lessons_untouched(self):
        def lessons():
            return {p: p.read_bytes() for p in rp.all_lessons()}

        before, first = lessons(), self.make()
        self.assertEqual(first[0], 0)
        self.assertEqual(sorted(p["kind"] for p in first[2].values()), sorted(bench.plan(11)))
        self.assertEqual(self.make()[2:], first[2:])
        self.assertGreater(len({frozenset(self.make(seed)[2]) for seed in range(6)}), 1)
        self.assertEqual(lessons(), before)

    def test_make_skips_a_stale_template_and_uses_another(self):
        for n in (0, 1):
            self.save(f"deeper/view-{n}", LESSON.replace("Jesus was indignant", "Jesus was angry"))
        skipped = set()
        for seed in range(8):
            code, out, planted, _ = self.make(seed)
            self.assertEqual(code, 0)
            self.assertEqual([lid for lid, p in planted.items() if p["kind"] == "view"], ["deeper/view-2"])
            skipped |= {n for n in (0, 1) if f"skipped: view template for deeper/view-{n}" in out}
        self.assertEqual(skipped, {0, 1})

    def test_make_stops_when_a_kind_has_none_left(self):
        for n in range(3):
            self.save(f"deeper/view-{n}", LESSON.replace("Jesus was indignant", "Jesus was angry"))
        code, out, _, _ = self.make()
        self.assertEqual(code, 2)
        self.assertIn("no usable view template is left", out)

    def test_templates_command_lists_stale_ones_without_failing(self):
        self.assertEqual(self.run_tool("templates"), (0, "templates: 12, stale: 0\n"))
        self.save("deeper/view-1", LESSON.replace("Jesus was indignant", "Jesus was angry"))
        code, out = self.run_tool("templates")
        self.assertEqual(code, 0)
        self.assertIn("stale: view template for deeper/view-1", out)
        self.assertIn("templates: 12, stale: 1", out)


class WrittenTemplates(unittest.TestCase):
    """The shape of bench_templates.py itself, without opening the lessons."""

    def test_templates_are_bilingual_and_no_lesson_is_shared(self):
        lessons = [t["lesson"] for t in bench_templates.TEMPLATES]
        self.assertEqual(len(lessons), len(set(lessons)))
        self.assertEqual({t["kind"] for t in bench_templates.TEMPLATES}, set(bench.TEMPLATE_KINDS))
        for t in bench_templates.TEMPLATES:
            with self.subTest(t["lesson"]):
                self.assertTrue(t["note"] and all(t["proof"]))
                self.assertTrue(all(a != b for a, b in zip(t["old"], t["new"])))

    def test_date_changes_one_year_the_same_way_in_both_languages(self):
        for t in bench_templates.TEMPLATES:
            if t["kind"] == "date":
                old, new = ([re.search(r"1\d{3}", x).group() for x in t[k]] for k in ("old", "new"))
                self.assertEqual(old[0], old[1])
                self.assertEqual(new[0], new[1])
                self.assertNotEqual(old, new)


if __name__ == "__main__":
    unittest.main()

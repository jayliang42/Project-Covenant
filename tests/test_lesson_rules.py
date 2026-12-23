"""Template rules for lessons (app/tools/lesson_rules.py)."""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app" / "tools"))
import lesson_rules as rules  # noqa: E402


def lesson(**extra):
    fm = {
        "title": {"zh": "读马可福音 10 章：小孩子和富有的人", "en": "Reading Mark 10: children and a rich man"},
        "summary": {"zh": "耶稣接待小孩子，又对一个富有的人说话。", "en": "Jesus welcomes children."},
        "before": {"zh": "这是上耶路撒冷路上的最后一站。读的时候留意两个人的对比。", "en": "The last stage."},
        "study": {"observe": [], "interpret": [], "apply": []},
        "check": [],
    }
    fm.update(extra)
    return fm


class UnionVersionBrackets(unittest.TestCase):
    def test_notes_go_and_words_of_the_verse_stay(self):
        import bible

        for verse, want in [
            ("神是个灵（或无个字），", "神是个灵，"),
            ("（大卫的诗。）耶和华是我的牧者", "耶和华是我的牧者"),
            ("他名叫迦得（就是万幸的意思）。", "他名叫迦得。"),
            ("自己家里（他楼上的窗户开向耶路撒冷），", "自己家里（他楼上的窗户开向耶路撒冷），"),
            ("“大利大，古米！”（翻出来就是说：“起来！”）", "“大利大，古米！”（翻出来就是说：“起来！”）"),
        ]:
            self.assertEqual(bible.zh_without_notes(verse), want)


class Measure(unittest.TestCase):
    def test_counts_only_chinese_and_separates_quotations(self):
        body = "## 小标题 | Heading\n\n耶稣说：“让小孩子到我这里来”，门徒不明白。<br>\nJesus said, “Allow the little children to come to me.”\n"
        m = rules.measure(body)
        self.assertEqual(m["total"], 17)
        self.assertEqual(m["commentary"], 8)
        self.assertEqual(m["longest"], 9)

    def test_short_quoted_words_are_not_quotations(self):
        self.assertEqual(rules.quotes("这里的“恼怒”和 41 节的“恼怒”是同一个词。"), [])


class Headings(unittest.TestCase):
    def test_ranges_must_cover_the_chapter(self):
        body = "## 小孩子（13–16 节）| Children (verses 13–16)\n\n正文。<br>\nBody.\n"
        msgs = rules.check_headings(lesson(), body)
        self.assertTrue(any("cover 4 of 52" in m for m in msgs))

    def test_full_cover_passes_and_one_plain_heading_is_allowed(self):
        body = ("## 上半（1–31 节）| First half (verses 1–31)\n\n"
                "## 下半（32–52 节）| Second half (verses 32–52)\n\n"
                "## 和别处的联系 | Links to the rest of Scripture\n")
        self.assertEqual(rules.check_headings(lesson(), body), [])

    def test_verse_beyond_the_chapter_is_reported(self):
        body = "## 全章（1–60 节）| Whole chapter (verses 1–60)\n"
        self.assertTrue(any("verse 60" in m for m in rules.check_headings(lesson(), body)))

    def test_a_range_in_another_chapter_is_present_but_not_measured(self):
        body = ("## 开头（9:42–50）| Opening (9:42–50)\n\n"
                "## 全章（1–52 节）| Whole chapter (verses 1–52)\n")
        self.assertEqual(rules.check_headings(lesson(), body), [])
        self.assertEqual(rules.heading_verses("## 一段（10:13–16）| A part (10:13–16)", 10), set(range(13, 17)))

    def test_a_part_chapter_lesson_is_measured_against_its_own_verses(self):
        fm = lesson(title={"zh": "读马可福音 10:13-31：小孩子和富有的人", "en": "Reading Mark 10:13-31: children and a rich man"})
        self.assertEqual(rules.verse_span(fm), (13, 31))
        body = "## 小孩子（13–16 节）| Children (verses 13–16)\n\n## 富有的人（17–31 节）| A rich man (verses 17–31)\n"
        self.assertEqual(rules.check_headings(fm, body), [])
        short = "## 小孩子（13–16 节）| Children (verses 13–16)\n"
        self.assertTrue(any("cover 4 of 19" in m for m in rules.check_headings(fm, short)))

    def test_verse_numbers_in_the_body(self):
        body = "门徒责备人（13 节），后来又争论（99 节）。<br>\nThe disciples rebuked them.\n"
        self.assertEqual(len(rules.check_verse_numbers(lesson(), body)), 1)


class Questions(unittest.TestCase):
    def test_reference_only_explanation(self):
        q = {"q": {"zh": "谁？"}, "options": [{"zh": "彼得"}, {"zh": "约翰"}], "answer": 0, "explain": {"zh": "见马可福音 10:14。"}}
        self.assertIn("explain", rules.check_question(q))

    def test_long_right_answer(self):
        q = {"options": [{"zh": "忧忧愁愁地走了，因为他的产业很多"}, {"zh": "立刻变卖"}, {"zh": "和耶稣争论"}], "answer": 0,
             "explain": {"zh": "二十二节说他忧忧愁愁地走了，因为他的产业很多。"}}
        self.assertIn("option-length", rules.check_question(q))

    def test_somewhat_longer_right_answer(self):
        # 10 characters against wrong ones of 7: more than 1.25 times and 3 characters longer.
        q = {"options": [{"zh": "他忧忧愁愁地走了回去"}, {"zh": "他立刻变卖了家"}, {"zh": "他和耶稣争论律"}], "answer": 0,
             "explain": {"zh": "二十二节说他忧忧愁愁地走了，因为他的产业很多。"}}
        self.assertIn("option-length", rules.check_question(q))

    def test_balanced_question_passes(self):
        q = {"options": [{"zh": "因为他的产业很多"}, {"zh": "因为门徒拦阻他"}, {"zh": "因为他不信律法"}], "answer": 0,
             "explain": {"zh": "二十二节说他忧忧愁愁地走了，因为他的产业很多。"}}
        self.assertEqual(rules.check_question(q), {})

    def test_new_question_types_need_their_fields(self):
        why = {"zh": "经文按这个先后记下这几件事，可以对照十三到五十二节。"}
        self.assertIn("quiz-shape", rules.check_question({"type": "order", "items": [{"zh": "甲"}], "explain": why}))
        self.assertEqual(rules.check_question({"type": "order", "items": [{"zh": "甲"}, {"zh": "乙"}, {"zh": "丙"}], "explain": why}), {})
        self.assertIn("quiz-shape", rules.check_question({"type": "match", "pairs": [{"left": {"zh": "甲"}}], "explain": why}))
        self.assertIn("quiz-shape", rules.check_question({"type": "cloze", "verse": "Mark 10:14", "explain": why}))

    def test_cloze_blank_must_be_in_the_scripture_block(self):
        fm = lesson(scripture=[{"refEn": "Mark 10:14", "text": {"zh": "让小孩子到我这里来", "en": "Allow the little children to come to me"}}],
                    check=[{"type": "cloze", "verse": "Mark 10:14", "blank": {"zh": "大人", "en": "little children"}, "options": [{"zh": "甲"}, {"zh": "乙"}]}])
        msgs = rules.check_cloze(fm)
        self.assertEqual(len(msgs), 1)
        self.assertIn("(zh)", msgs[0])


class Lesson(unittest.TestCase):
    def test_other_lessons_only_get_summary_and_quiz_rules(self):
        fm = lesson()
        del fm["study"]
        self.assertEqual(rules.check_lesson(fm, "正文。<br>\nBody.\n"), {})

    def test_chapter_lesson_reports_each_rule(self):
        fm = lesson(reflect=[{"zh": "想一想。"}])
        body = "## 小标题 | Heading\n\n“我们素常彼此谈论，以为甘甜；我们与群众在神的殿中同行”。“用诗篇祷告”一课讲了这件事。<br>\nEnglish.\n"
        found = rules.check_lesson(fm, body, {rules.first_sentence(fm["before"]["zh"])})
        for rule in ("commentary", "quote-share", "quote-length", "headings", "before-repeat", "pointer", "reflect", "quiz-count"):
            self.assertIn(rule, found)

    def test_long_summary_and_quotation(self):
        fm = lesson(summary={"zh": "耶稣说“让小孩子到我这里来，不要禁止他们”。" + "很长" * 30})
        self.assertEqual(len(rules.check_lesson(fm, "", set())["summary"]), 2)



class ScripturePrivacy(unittest.TestCase):
    """A scripture block the publication guard would stop is named by the lesson check itself.

    The test swaps in a stand-in for the guard's scanner, so this file holds no sentence the guard stops.
    """

    def run_check(self, flagged: bool):
        import check_lessons
        from types import SimpleNamespace

        real = check_lessons.privacy_scan
        check_lessons.privacy_scan = lambda location, text: [SimpleNamespace(rule_id="AUTOBIOGRAPHICAL_STATEMENT_EN")] if flagged and text else []
        try:
            fm = {"scripture": [{"ref": "约翰福音 11:35", "refEn": "John 11:35", "text": {"zh": "耶稣哭了。", "en": "Jesus wept."}}]}
            return check_lessons.check_scripture(fm)
        finally:
            check_lessons.privacy_scan = real

    def test_flagged_block_is_reported(self):
        probs = self.run_check(True)
        self.assertTrue(any("John 11:35 (en) would be stopped by the privacy guard (AUTOBIOGRAPHICAL_STATEMENT_EN)" in p for p in probs), probs)

    def test_unflagged_block_is_not_reported(self):
        self.assertFalse(any("privacy guard" in p for p in self.run_check(False)))


class VerseQuotes(unittest.TestCase):
    """“…”（N 节） and “…” (verse N) in a chapter lesson are checked against that verse.

    The test swaps in a stand-in for the verse lookup, so it needs neither the lock nor the sources.
    """

    BODY = "他说“愿你平安”（2 节）。<br>\nHe said “peace be with you” (verse 2).\n"

    def run_check(self, zh: str, en: str):
        import check_lessons

        real = check_lessons._verses
        texts = {"zh": check_lessons.zhcore(zh), "en": " ".join(check_lessons.words(en))}
        check_lessons._verses = lambda book, spec, lang, keep_notes=False: texts[lang]
        try:
            fm = {"title": {"zh": "读约翰福音 20：平安", "en": "Reading John 20: Peace"}}
            return check_lessons.check_verse_quotes(fm, self.BODY)
        finally:
            check_lessons._verses = real

    def test_matching_quotes_pass(self):
        self.assertEqual(self.run_check("耶稣说：愿你平安。", "Jesus said, Peace be with you."), [])

    def test_front_matter_is_checked(self):
        import check_lessons

        real = check_lessons._verses
        check_lessons._verses = lambda book, spec, lang, keep_notes=False: check_lessons.zhcore("耶稣说：愿你平安。") if lang == "zh" else "jesus said peace be with you"
        try:
            fm = {"title": {"zh": "读约翰福音 20：平安", "en": "Reading John 20: Peace"},
                  "study": {"interpret": [{"zh": "“你们来看看”（2 节）是什么意思？", "en": "What does “look at this” (verse 2) mean?"}]}}
            self.assertEqual(len(check_lessons.check_verse_quotes(fm, "")), 2)
        finally:
            check_lessons._verses = real

    def test_chapter_and_verse_without_book(self):
        import check_lessons

        real = check_lessons._verses
        seen = []
        def fake(book, spec, lang, keep_notes=False):
            seen.append((book, spec))
            return check_lessons.zhcore("耶稣说：愿你平安。") if lang == "zh" else "jesus said peace be with you"
        check_lessons._verses = fake
        try:
            fm = {"title": {"zh": "读约翰福音 20：平安", "en": "Reading John 20: Peace"}}
            body = "前面说过“你们来看看”（14:27）。<br>\nEarlier he said “look at this” (14:27).\n"
            self.assertEqual(len(check_lessons.check_verse_quotes(fm, body)), 2)
            self.assertIn(("John", "14:27"), seen)
        finally:
            check_lessons._verses = real

    def test_wrong_quotes_are_reported(self):
        probs = self.run_check("耶稣说：你们看。", "Jesus said, Look.")
        self.assertEqual(len(probs), 2, probs)


if __name__ == "__main__":
    unittest.main()

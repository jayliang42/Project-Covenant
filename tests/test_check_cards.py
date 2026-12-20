"""Hand-written review cards (app/tools/check_cards.py)."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app" / "tools"))
import check_cards  # noqa: E402


class WordCardTests(unittest.TestCase):
    def setUp(self):
        self.terms = check_cards.glossary_terms()
        self.tmp = tempfile.TemporaryDirectory()
        self.saved = check_cards.CARDS
        check_cards.CARDS = Path(self.tmp.name)

    def tearDown(self):
        check_cards.CARDS = self.saved
        self.tmp.cleanup()

    def check(self, text: str) -> list[str]:
        (check_cards.CARDS / "words.yaml").write_text(text, encoding="utf-8")
        return check_cards.check_words(self.terms)

    def test_the_committed_file_passes(self):
        check_cards.CARDS = self.saved
        self.assertEqual(check_cards.check_words(self.terms), [])

    def test_a_good_entry_passes(self):
        self.assertEqual(self.check("grace:\n  verse: Titus 2:11\n  confuse: [mercy]\nmercy:\n  confuse: [grace]\n"), [])

    def test_unknown_word_and_field(self):
        out = self.check("not-a-word:\n  verse: Titus 2:11\ngrace:\n  colour: blue\n")
        self.assertTrue(any("not a word in Glossary" in p for p in out))
        self.assertTrue(any("unknown fields" in p for p in out))

    def test_confuse_pairs_go_both_ways(self):
        out = self.check("grace:\n  confuse: [mercy, grace]\n")
        self.assertTrue(any("does not list grace" in p for p in out))
        self.assertTrue(any("names the word itself" in p for p in out))

    def test_verse_must_hold_the_word_and_be_in_the_lock(self):
        out = self.check("grace:\n  verse: Psalms 130:4\nmercy:\n  verse: Obadiah 1:20\nfaith:\n  verse: John 1:1-2\n")
        self.assertTrue(any("does not contain 恩典" in p for p in out))
        self.assertTrue(any("not in scripture-lock.json" in p for p in out))
        self.assertTrue(any("not a single verse" in p for p in out))

    def test_one_character_words_get_no_verse(self):
        out = self.check("sin:\n  verse: Romans 3:23\n")
        self.assertTrue(any("one character" in p for p in out), out)

    def test_a_good_situation_passes(self):
        ok = 'sin:\n  situation:\n    zh: "同事问“罪”是什么意思。你怎么说？"\n    en: "A coworker asks what “sin” means. What do you say?"\n'
        self.assertEqual(self.check(ok), [])

    def test_situation_must_name_the_word_ask_and_keep_the_style(self):
        out = self.check('grace:\n  situation:\n    zh: "这不是规矩而是礼物。你怎么说"\n    en: "How would you explain mercy."\n'
                         'mercy:\n  situation:\n    zh: "只有中文"\n')
        self.assertTrue(any("zh does not name 恩典" in p for p in out), out)
        self.assertTrue(any("en does not name Grace" in p for p in out), out)
        self.assertTrue(any("zh does not end with ？" in p for p in out), out)
        self.assertTrue(any("en does not end with ?" in p for p in out), out)
        self.assertTrue(any("style[contrast" in p for p in out), out)
        self.assertTrue(any("needs non-empty `zh` and `en`" in p for p in out), out)


if __name__ == "__main__":
    unittest.main()


class PeopleCardTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.saved = check_cards.CARDS
        check_cards.CARDS = Path(self.tmp.name)

    def tearDown(self):
        check_cards.CARDS = self.saved
        self.tmp.cleanup()

    def check(self, text: str) -> list[str]:
        (check_cards.CARDS / "people.yaml").write_text(text, encoding="utf-8")
        return check_cards.check_people()

    def test_the_committed_file_passes(self):
        check_cards.CARDS = self.saved
        self.assertEqual(check_cards.check_people(), [])

    def test_a_good_entry_passes(self):
        self.assertEqual(self.check("- name: 路得\n  verse: Ruth 1:16\n  testament: ot\n"), [])

    def test_unknown_name_duplicate_and_testament(self):
        out = self.check("- name: 无名氏\n  verse: Ruth 1:16\n  testament: ot\n- name: 路得\n  verse: Ruth 1:16\n  testament: ot\n- name: 路得\n  verse: Ruth 1:16\n  testament: old\n")
        self.assertTrue(any("not a name in PEOPLE" in p for p in out))
        self.assertTrue(any("listed twice" in p for p in out))
        self.assertTrue(any("testament must be" in p for p in out))

    def test_verse_must_name_the_person(self):
        out = self.check("- name: 路得\n  verse: Titus 2:11\n  testament: ot\n")
        self.assertTrue(any("does not contain 路得" in p for p in out))

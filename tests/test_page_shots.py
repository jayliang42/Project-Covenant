"""The parts of app/tools/page_shots.py that need no browser."""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app" / "tools"))
import page_shots as ps  # noqa: E402


def entry(**more) -> dict:
    return {"problems": [], "notes": [], **more}


class PageShotsTest(unittest.TestCase):
    def test_every_page_is_taken_in_both_languages_and_themes(self):
        names = [shot[0] for shot in ps.SHOTS]
        self.assertEqual(len(names), 16)
        self.assertEqual(len(set(names)), 16)
        self.assertIn("me-en-dark", names)

    def test_seeded_lessons_exist(self):
        lessons = Path(__file__).resolve().parents[1] / "app" / "src" / "content" / "lessons"
        state = ps.seed_state("zh", {})
        for lesson in {ps.LESSON, *state["completed"], *state["notes"]}:
            self.assertTrue((lessons / f"{lesson}.md").is_file(), lesson)

    def test_seed_uses_the_builds_quiz_versions(self):
        course = {"tracks": [{"id": "seeking", "lessons": [["02-why-is-there-suffering", "", "", 0, 9, 3, "abc"], ["x", "", "", 0, 9]]}]}
        versions = ps.quiz_versions(course)
        self.assertEqual(versions, {ps.LESSON: "abc"})
        state = ps.seed_state("en", versions)
        self.assertEqual(state["quiz"], {ps.LESSON: "abc"})
        self.assertEqual(state["settings"]["lang"], "en")

    def test_base_path_is_read_from_the_build(self):
        self.assertEqual(ps.base_of('<html lang="zh-Hans" data-base="/Project-Covenant/learn/">'), "/Project-Covenant/learn/")
        with self.assertRaises(ValueError):
            ps.base_of("<html>")

    def test_kind_of_previous(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            self.assertEqual(ps.kind_of(None), "none")
            self.assertEqual(ps.kind_of(folder / "missing"), "none")
            self.assertEqual(ps.kind_of(folder), "none")
            (folder / "home-zh-light.png").touch()
            self.assertEqual(ps.kind_of(folder), "pictures")
            (folder / "index.html").touch()
            self.assertEqual(ps.kind_of(folder), "build")

    def test_a_small_change_is_never_shown_as_zero(self):
        self.assertEqual(ps.percent(0, 100), "0.00%")
        self.assertEqual(ps.percent(1, 1_000_000), "<0.01%")
        self.assertEqual(ps.percent(1, 8), "12.50%")

    def test_report_lists_changed_pages_most_changed_first(self):
        text = ps.report_text({"compared_with": "pictures", "pages": {
            "home-zh-light": entry(changed=1, total=100, height=900, height_before=900),
            "me-zh-light": entry(changed=50, total=100, height=950, height_before=900),
            "review-zh-light": entry(changed=0),
            "lesson-zh-light": entry(new=True),
        }})
        self.assertIn("2 of 4 pages changed.", text)
        self.assertLess(text.index("| `me-zh-light` | 50.00% | 900 → 950 px |"), text.index("| `home-zh-light` | 1.00% | 900 px |"))
        self.assertNotIn("review-zh-light", text)
        self.assertIn("No earlier picture / 没有上一次的截图: `lesson-zh-light`", text)

    def test_report_names_failures_and_a_missing_earlier_build(self):
        text = ps.report_text({"compared_with": "none", "pages": {"home-en-dark": {"problems": ["script error: x"], "notes": []}}})
        self.assertIn("- `home-en-dark`: script error: x", text)
        self.assertIn("no earlier build to compare with", text)

    def test_server_answers_only_under_the_base_path(self):
        with tempfile.TemporaryDirectory() as tmp:
            dist = Path(tmp)
            (dist / "me").mkdir()
            (dist / "me" / "index.html").write_text(json.dumps("me"), encoding="utf-8")
            with ps.serve(dist, "/base/learn/") as origin:
                self.assertEqual(urlopen(f"{origin}/base/learn/me/").read(), b'"me"')
                for path in ("/me/", "/base/learn/missing/", "/base/learn/"):
                    with self.assertRaises(HTTPError) as caught:
                        urlopen(origin + path)
                    caught.exception.close()
                    self.assertEqual(caught.exception.code, 404)


if __name__ == "__main__":
    unittest.main()

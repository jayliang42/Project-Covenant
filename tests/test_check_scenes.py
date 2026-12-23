"""Walk-through scenes (app/tools/check_scenes.py): the label of a slider and the note before a hard stop."""
from __future__ import annotations

import copy
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app" / "tools"))
import check_scenes  # noqa: E402

CARE = {"zh": "这一站说到一件难过的事。", "en": "This stop tells of something hard."}


class SceneFieldTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.scenes = check_scenes.load()

    def problems(self, stop: int, **fields) -> list[str]:
        """What the check says about the Capernaum scene when these fields are put on one stop."""
        scene = copy.deepcopy(self.scenes["capernaum"])
        scene["stations"][stop].update(fields)
        return check_scenes.check_scene("capernaum", scene)

    def test_every_scene_passes(self):
        for slug, scene in self.scenes.items():
            self.assertEqual(check_scenes.check_scene(slug, scene), [], slug)

    def test_dial_needs_both_languages(self):
        self.assertEqual(self.problems(0, dial={"zh": "调一调", "en": "Move it"}), [])
        self.assertTrue(any(".dial" in p for p in self.problems(0, dial={"zh": "调一调"})))
        self.assertTrue(any(".dial" in p for p in self.problems(0, dial="Move it")))

    def test_care_passes_on_a_stop_in_the_middle(self):
        self.assertEqual(self.problems(1, care=CARE), [])

    def test_care_needs_both_languages(self):
        for broken in ({"zh": CARE["zh"]}, "This stop is hard."):
            self.assertTrue(any(".care: needs" in p for p in self.problems(1, care=broken)), broken)

    def test_care_begins_with_this_stop(self):
        found = self.problems(1, care={"zh": "下一站说到一件难过的事。", "en": "The next stop is hard."})
        self.assertEqual(len([p for p in found if "must begin with" in p]), 2)

    def test_care_needs_a_stop_on_both_sides(self):
        for stop in (0, len(self.scenes["capernaum"]["stations"]) - 1):
            self.assertTrue(any("a stop before it" in p for p in self.problems(stop, care=CARE)))

    def test_a_stop_with_care_asks_no_question(self):
        stop = next(i for i, s in enumerate(self.scenes["capernaum"]["stations"]) if s.get("check") and i)
        self.assertTrue(any("asks no question" in p for p in self.problems(stop, care=CARE)))


if __name__ == "__main__":
    unittest.main()

"""Check the walk-through scenes: app/src/data/scenes/*.yaml.

    python3 app/tools/check_scenes.py

- every text has `zh` and `en`, passes the lessons' style rules and the privacy scan;
- station ids are unique; each stop has at least one verse, and every verse is in scripture-lock.json;
- `check` has three or more options, a valid `answer` and an `explain`;
- every `history` line has a claim in both languages and a source with a label and an https URL;
- every lesson under `lessons` exists and names a real stop.

Exit status is 1 when a problem is found.
"""
from __future__ import annotations

import sys
from pathlib import Path

import re
import yaml

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bible  # noqa: E402
from check_cards import privacy_scan, verse_text  # noqa: E402
from check_lessons import BAD as STYLE  # noqa: E402

APP = HERE.parent
SCENES = APP / "src" / "data" / "scenes"
LESSONS = APP / "src" / "content" / "lessons"
TEXTS = ("name", "size", "about", "stated", "guess", "go")


def load() -> dict[str, dict]:
    return {p.stem: yaml.safe_load(p.read_text(encoding="utf-8")) for p in sorted(SCENES.glob("*.yaml"))}


def touch_verses() -> None:
    """Read every scene verse once, so `check_lessons.py --update-lock` keeps them in the lock."""
    for scene in load().values():
        for s in scene.get("stations") or []:
            for ref in s.get("verses") or []:
                try:
                    verse_text(str(ref))
                except (KeyError, ValueError):
                    pass


def check_text(where: str, t) -> list[str]:
    if not isinstance(t, dict) or set(t) != {"zh", "en"} or not all(isinstance(v, str) and v.strip() for v in t.values()):
        return [f"{where}: needs non-empty `zh` and `en` and nothing else"]
    out = []
    for lang, s in t.items():
        out += [f"{where}.{lang}: style: {label}" for pat, label in STYLE if re.search(pat, s)]
        if privacy_scan(where, s):
            out.append(f"{where}.{lang}: stopped by the privacy scan")
    return out


def check_scene(slug: str, d: dict) -> list[str]:
    out = check_text(f"{slug}.title", d.get("title")) + check_text(f"{slug}.summary", d.get("summary"))
    above = d.get("above") or {}
    out += check_text(f"{slug}.start", d.get("start"))
    out += check_text(f"{slug}.above.button", above.get("button")) + check_text(f"{slug}.above.note", above.get("note"))
    stations = d.get("stations") or []
    ids = [s.get("id") for s in stations]
    if len(set(ids)) != len(ids) or not ids:
        out.append(f"{slug}: stop ids must be present and unique")
    for s in stations:
        at = f"{slug}.{s.get('id')}"
        for k in TEXTS:
            out += check_text(f"{at}.{k}", s.get(k))
        if "place" in s:
            out += check_text(f"{at}.place", s["place"])
        if not s.get("verses"):
            out.append(f"{at}: needs a verse")
        for ref in s.get("verses") or []:
            try:
                verse_text(str(ref))
            except KeyError:
                out.append(f"{at}: not in scripture-lock.json: {ref}")
            except ValueError as e:
                out.append(f"{at}: {e}")
        q = s.get("check")
        if q:
            opts = q.get("options") or []
            out += check_text(f"{at}.check.q", q.get("q")) + check_text(f"{at}.check.explain", q.get("explain"))
            for i, o in enumerate(opts):
                out += check_text(f"{at}.check.options[{i}]", o)
            if len(opts) < 3 or not isinstance(q.get("answer"), int) or not 0 <= q["answer"] < len(opts):
                out.append(f"{at}.check: needs three options and a valid answer")
        for i, h in enumerate(s.get("history") or []):
            out += check_text(f"{at}.history[{i}].text", h.get("text"))
            src = h.get("source") or {}
            out += check_text(f"{at}.history[{i}].source.label", src.get("label"))
            if not str(src.get("url", "")).startswith("https://"):
                out.append(f"{at}.history[{i}]: source needs an https url")
    for lesson, stop in (d.get("lessons") or {}).items():
        if not (LESSONS / f"{lesson}.md").is_file():
            out.append(f"{slug}.lessons: no such lesson: {lesson}")
        if stop not in ids:
            out.append(f"{slug}.lessons: {lesson} names an unknown stop: {stop}")
    return out


def main() -> int:
    scenes = load()
    problems = [p for slug, d in scenes.items() for p in check_scene(slug, d)]
    for p in problems:
        print(p)
    print(f"scenes: {len(scenes)}  stops: {sum(len(d.get('stations') or []) for d in scenes.values())}  problems: {len(problems)}"
          f"  (scripture from {'sources' if bible.using_sources() else 'lock'})")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())

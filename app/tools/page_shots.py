"""Take phone-width pictures of a built learning app and compare them with an earlier build.

    python3 app/tools/page_shots.py --dist app/dist --out DIR
    python3 app/tools/page_shots.py --dist app/dist --out DIR --previous OLD

OLD is an earlier build (a folder with index.html) or the `current` folder of an earlier run.
DIR gets the pictures in `current/`, the earlier picture and a difference picture of each changed
page in `previous/` and `diff/`, and the list of changed pages in `report.md` and `report.json`.

A changed page is information. The exit code is 1 only when a page of --dist does not render,
throws a script error, or scrolls sideways. The builds are served on loopback and are not changed.
Needs Playwright for Python with Chromium, which CI already installs for the reading site.
"""
from __future__ import annotations

import argparse
import base64
import json
import re
import shutil
import sys
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from time import monotonic
from urllib.parse import urlsplit

KEY = "covenant-learn:v2"  # the store's key, app/src/scripts/store.ts
NOW = "2026-03-04T12:00:00Z"  # a Wednesday; every date in the seeded record is counted from it
LESSON = "seeking/02-why-is-there-suffering"
VIEWPORT = {"width": 390, "height": 844}

# Name, path, and an element that shows up only when the page's script has drawn its content.
PAGES = (
    ("home", "", "[data-continue] a"),
    ("lesson", f"learn/{LESSON}/", "[data-lesson-id] h1"),
    ("review", "review/", "[data-trainer-stage] > *"),
    ("me", "me/", "[data-my-courses] a"),
)
LANGS = ("zh", "en")
THEMES = ("light", "dark")
SHOTS = tuple((f"{page}-{lang}-{theme}", path, ready, lang, theme)
              for page, path, ready in PAGES for lang in LANGS for theme in THEMES)


# ---------- parts without a browser ----------

def base_of(html: str) -> str:
    """The base path a build was made for (BASE_PATH), read from its home page."""
    found = re.search(r'<html[^>]*\sdata-base="(/[^"]*)"', html)
    if not found:
        raise ValueError("index.html has no data-base; is this a build of the learning app?")
    return found[1]


def quiz_versions(course: dict) -> dict[str, str]:
    """Lesson id -> version code of its quiz, from data/course.json."""
    return {f"{t['id']}/{row[0]}": row[6] for t in course.get("tracks", []) for row in t["lessons"] if len(row) > 6}


def seed_state(lang: str, versions: dict[str, str]) -> dict:
    """The learner's record every picture is taken with. Shape: `State` in store.ts."""
    done = ["curious/01-a-library-of-books", "curious/02-many-kinds-of-writing", "curious/03-how-the-bible-came-to-us"]
    cards = {
        # Flagged, so it is the first card of the round.
        f"q:{LESSON}#0": {"step": 1, "due": "2026-03-03", "last": "2026-03-02", "flag": True},
        f"q:{done[0]}#0": {"step": 3, "due": "2026-03-20", "last": "2026-02-27"},
        f"q:{done[0]}#1": {"step": 1, "due": "2026-03-04", "last": "2026-03-03"},
        "w:grace": {"step": 2, "due": "2026-03-04", "last": "2026-03-01"},
        "v:Psalm 34:18": {"step": 0, "due": "2026-03-04", "queued": True},
    }
    quizzed = {k[2:].split("#")[0] for k in cards if k.startswith("q:")}
    return {
        "v": 2,
        "track": "curious",
        "completed": {lesson: f"2026-03-0{i + 2}T09:00:00.000Z" for i, lesson in enumerate(done)},
        "notes": {LESSON: "Psalm 34:18 | 诗篇 34:18"},
        "last": LESSON,
        "days": ["2026-03-02", "2026-03-03", "2026-03-04"],
        "settings": {"lang": lang, "theme": "system", "size": "m"},
        "cards": cards,
        # With the build's own version codes the app keeps the seeded cards after a quiz is edited.
        "quiz": {lesson: versions[lesson] for lesson in sorted(quizzed) if lesson in versions},
        "saved": {"Psalm 34:18": {
            "ref": "诗篇 34:18", "refEn": "Psalm 34:18", "lesson": LESSON, "added": "2026-03-03",
            "zh": "耶和华靠近伤心的人，拯救灵性痛悔的人。",
            "en": "Yahweh is near to those who have a broken heart, and saves those who have a crushed spirit.",
        }},
        "packs": {},
    }


def kind_of(folder: Path | None) -> str:
    """What --previous points at: a build, the pictures of an earlier run, or nothing."""
    if folder and (folder / "index.html").is_file():
        return "build"
    if folder and any(folder.glob("*.png")):
        return "pictures"
    return "none"


def percent(changed: int, total: int) -> str:
    share = 100 * changed / total if total else 0
    if changed and share < 0.01:
        return "<0.01%"
    return f"{share:.2f}%"


def report_text(result: dict) -> str:
    """The short list for people: failures first, then the changed pages, most changed first."""
    pages = result["pages"]
    failed = {n: p["problems"] for n, p in pages.items() if p["problems"]}
    lines = ["# Learning app pictures | 学习应用截图", ""]
    if failed:
        lines += [f"{len(failed)} of {len(pages)} pictures show a page that fails. / {len(pages)} 张截图里有 {len(failed)} 张的页面出错。", ""]
        lines += [f"- `{n}`: {'; '.join(problems)}" for n, problems in failed.items()] + [""]
    if result["compared_with"] == "none":
        lines.append(f"{len(pages)} pictures taken. There was no earlier build to compare with. / 截了 {len(pages)} 张图，没有上一次的构建可以对比。")
    else:
        changed = sorted((n for n, p in pages.items() if p.get("changed")), key=lambda n: -pages[n]["changed"] / pages[n]["total"])
        new = [n for n, p in pages.items() if p.get("new")]
        lines.append(f"{len(changed)} of {len(pages)} pages changed. / {len(pages)} 页里有 {len(changed)} 页有变化。")
        if changed:
            lines += ["", "| Page / 页面 | Changed pixels / 变化的像素 | Height / 高度 |", "| --- | --- | --- |"]
            for n in changed:
                p = pages[n]
                height = f"{p['height']} px" if p["height"] == p["height_before"] else f"{p['height_before']} → {p['height']} px"
                lines.append(f"| `{n}` | {percent(p['changed'], p['total'])} | {height} |")
        if new:
            lines += ["", f"No earlier picture / 没有上一次的截图: {', '.join(f'`{n}`' for n in new)}"]
    notes = [f"- `{n}`: {note}" for n, p in pages.items() for note in p["notes"]]
    if notes:
        lines += ["", "Notes / 备注:", ""] + notes
    return "\n".join(lines) + "\n"


# ---------- serving a build ----------

@contextmanager
def serve(dist: Path, base: str):
    """Serve `dist` on loopback under the base path it was built for."""

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(dist), **kwargs)

        def send_head(self):
            if not self.path.startswith(base):
                self.send_error(404)
                return None
            self.path = "/" + self.path[len(base):]
            return super().send_head()

        def list_directory(self, path):
            self.send_error(404)

        def log_message(self, *args):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()


# ---------- the browser ----------

# Blur behind the translucent bars is drawn a shade differently from run to run, so it is left out.
STILL = "* { backdrop-filter: none !important; }"

SETTLE = """async () => {
  const images = [...document.images];
  images.forEach((image) => { image.loading = 'eager'; });
  await Promise.all(images.map((image) => image.decode().catch(() => {})));
  await document.fonts.ready;
}"""

SIDEWAYS = """() => {
  const extra = document.documentElement.scrollWidth - innerWidth;
  if (extra <= 1) return '';
  // What sits inside a strip with its own scrolling does not widen the page.
  const contained = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true; };
  let worst = '', right = innerWidth + 1;
  for (const el of document.querySelectorAll('body *')) {
    if (contained(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.right > right) { right = box.right; worst = el.tagName.toLowerCase() + '.' + (el.getAttribute('class') || ''); }
  }
  return `scrolls sideways by ${extra} px (${worst})`;
}"""

DIFF = """async ([source, before, after]) => {
  const { diffPixels } = await import('data:text/javascript;base64,' + source);
  const read = async (png) => {
    const blob = await (await fetch('data:image/png;base64,' + png)).blob();
    const bitmap = await createImageBitmap(blob);
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0);
    return context.getImageData(0, 0, bitmap.width, bitmap.height);
  };
  const a = await read(before), b = await read(after);
  const { changed, total, picture } = diffPixels(a, b);
  const canvas = new OffscreenCanvas(picture.width, picture.height);
  canvas.getContext('2d').putImageData(new ImageData(picture.data, picture.width, picture.height), 0, 0);
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { changed, total, height: b.height, height_before: a.height, png: btoa(text) };
}"""


def shoot(browser, origin: str, base: str, shot: tuple, state: dict) -> tuple[bytes | None, list[str], list[str]]:
    """One picture. Returns the PNG, the problems that fail the run, and notes that do not."""
    from playwright.sync_api import Error

    _, path, ready, lang, theme = shot
    problems: list[str] = []
    notes: list[str] = []
    context = browser.new_context(
        viewport=VIEWPORT, device_scale_factor=1, has_touch=True, color_scheme=theme, reduced_motion="reduce",
        locale="zh-CN" if lang == "zh" else "en-US", timezone_id="UTC", service_workers="block",
    )
    try:
        context.set_default_timeout(15000)
        context.clock.set_fixed_time(NOW)
        # Quiz options are shuffled with Math.random; a fixed value gives every run the same order.
        context.add_init_script(
            f"Math.random = () => 0.5; try {{ localStorage.setItem({json.dumps(KEY)}, {json.dumps(json.dumps(state))}); }} catch {{}}"
        )

        def on_request(route):
            if route.request.url.startswith(origin + "/"):
                route.continue_()
            else:
                notes.append(f"asked for another site: {urlsplit(route.request.url).netloc}")
                route.abort()

        context.route("**/*", on_request)
        page = context.new_page()
        page.on("pageerror", lambda error: problems.append(f"script error: {str(error).splitlines()[0][:200]}"))
        page.on("response", lambda r: notes.append(f"{r.status} for {urlsplit(r.url).path}") if r.status >= 400 else None)
        png = None
        try:
            response = page.goto(origin + base + path, wait_until="networkidle")
            if not response or response.status >= 400:
                return None, [f"does not render: HTTP {response.status if response else 'none'}"], notes
            page.locator(ready).first.wait_for(state="visible")
            page.evaluate(SETTLE)
            if sideways := page.evaluate(SIDEWAYS):
                problems.append(sideways)
            # A window as tall as the page puts the fixed tab bar at the end, where it covers nothing.
            page.set_viewport_size({**VIEWPORT, "height": max(VIEWPORT["height"], page.evaluate("document.documentElement.scrollHeight"))})
            # Two equal pictures in a row mean that the page has stopped moving.
            for _ in range(8):
                last, png = png, page.screenshot(full_page=True, animations="disabled", style=STILL)
                if last == png:
                    break
            else:
                notes.append("the page was still changing when the picture was taken")
        except Error as error:
            problems.append(f"does not render: {str(error).splitlines()[0][:200]}")
        return png, problems, notes
    finally:
        context.close()


def shoot_build(browser, dist: Path, out: Path) -> dict[str, dict]:
    base = base_of((dist / "index.html").read_text(encoding="utf-8"))
    versions = quiz_versions(json.loads((dist / "data" / "course.json").read_text(encoding="utf-8")))
    out.mkdir(parents=True)
    pages = {}
    with serve(dist, base) as origin:
        for shot in SHOTS:
            png, problems, notes = shoot(browser, origin, base, shot, seed_state(shot[3], versions))
            if png:
                (out / f"{shot[0]}.png").write_bytes(png)
            pages[shot[0]] = {"problems": problems, "notes": sorted(set(notes))}
    return pages


def compare(browser, before: Path, after: Path, diff: Path, pages: dict[str, dict]) -> None:
    source = base64.b64encode((Path(__file__).parent / "pixel_diff.mjs").read_bytes()).decode()
    diff.mkdir()
    page = browser.new_page()
    for name, entry in pages.items():
        old, new = before / f"{name}.png", after / f"{name}.png"
        if not new.is_file():
            continue
        if not old.is_file():
            entry["new"] = True
            continue
        a, b = old.read_bytes(), new.read_bytes()
        if a == b:
            entry["changed"] = 0
            continue
        found = page.evaluate(DIFF, [source, base64.b64encode(a).decode(), base64.b64encode(b).decode()])
        png = base64.b64decode(found.pop("png"))
        entry.update(found)
        if found["changed"]:
            (diff / f"{name}.png").write_bytes(png)
    page.close()


def run(dist: Path, out: Path, previous: Path | None) -> dict:
    from playwright.sync_api import sync_playwright

    if out.exists() and any(out.iterdir()):
        raise ValueError(f"{out} is not empty; give a new folder")
    out.mkdir(parents=True, exist_ok=True)
    started = monotonic()
    kind = kind_of(previous)
    result = {"compared_with": kind}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        result["chromium"] = browser.version
        pages = result["pages"] = shoot_build(browser, dist, out / "current")
        if kind != "none":
            before = out / "previous"
            if kind == "build":
                for name, old in shoot_build(browser, previous, before).items():
                    pages[name]["notes"] += [f"earlier build: {text}" for text in old["problems"]]
            else:
                before.mkdir()
                for name in pages:
                    if (previous / f"{name}.png").is_file():
                        shutil.copyfile(previous / f"{name}.png", before / f"{name}.png")
            compare(browser, before, out / "current", out / "diff", pages)
            for name, entry in pages.items():  # keep only what helps to look at a change
                if not entry.get("changed"):
                    (before / f"{name}.png").unlink(missing_ok=True)
        browser.close()
    result["seconds"] = round(monotonic() - started, 1)
    (out / "report.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out / "report.md").write_text(report_text(result), encoding="utf-8")
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dist", required=True, type=Path, help="the build to look at")
    parser.add_argument("--out", required=True, type=Path, help="a new or empty folder for the pictures")
    parser.add_argument("--previous", type=Path, help="an earlier build, or the pictures of an earlier run")
    args = parser.parse_args()
    try:
        result = run(args.dist.resolve(), args.out, args.previous.resolve() if args.previous else None)
    except (OSError, ValueError) as error:
        print(f"page_shots: {error}", file=sys.stderr)
        return 1
    print(report_text(result), end="")
    failed = sum(bool(p["problems"]) for p in result["pages"].values())
    print(f"\npictures={len(result['pages'])} failed={failed} compared_with={result['compared_with']} seconds={result['seconds']}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())

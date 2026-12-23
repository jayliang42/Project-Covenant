import { readFileSync, readdirSync } from 'node:fs';
// Walk-through scenes: text joined with the scripture lock, and the link from a lesson to a stop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { careBefore, loadScenes, sceneForLesson } from '../src/lib/scenes.mjs';

test('every stop has its verses in both languages', () => {
  for (const scene of loadScenes()) {
    assert.ok(scene.stations.length > 1, scene.slug);
    for (const s of scene.stations) for (const v of s.verses) assert.ok(v.zh && v.en && v.ref, `${scene.slug}.${s.id}`);
  }
});

test('a lesson opens the scene at its own stop', () => {
  const link = sceneForLesson('deeper/385-the-ark-thread');
  assert.equal(link?.scene.slug, 'tabernacle');
  assert.equal(link?.station.id, 'ark');
  assert.equal(sceneForLesson('deeper/none'), undefined);
});

test('the note before a hard stop speaks of the next stop on the card before it', () => {
  assert.deepEqual(careBefore({ zh: '这一站说到一件事。你可以跳过这一站。', en: 'This stop tells of it. You can leave this stop out.' }), {
    zh: '下一站说到一件事。你可以跳过这一站。',
    en: 'The next stop tells of it. You can leave this stop out.',
  });
  const noted = loadScenes().flatMap((scene) => scene.stations.map((s, i) => ({ scene, s, i }))).filter(({ s }) => s.care);
  assert.ok(noted.some(({ scene, s }) => scene.slug === 'philippi' && s.id === 'here'));
  for (const { scene, s, i } of noted) {
    const at = `${scene.slug}.${s.id}`;
    assert.ok(scene.stations[i - 1] && scene.stations[i + 1], `${at}: a stop before it and one to go on to`);
    assert.notDeepEqual(careBefore(s.care!), s.care, at);
    assert.equal(s.check, undefined, `${at}: no question`);
  }
});

test('the page prints the note twice and takes the labels of the sliders from the scene', () => {
  const page = readFileSync(new URL('../src/pages/scenes/[slug].astro', import.meta.url), 'utf8');
  assert.match(page, /<Bi text=\{s\.care\} \/>/);
  assert.match(page, /<Bi text=\{careBefore\(next\.care\)\} \/>/);
  // both notes have a way past: from the stop itself, and from the stop before it
  assert.match(page, /only-3d" type="button" data-skip=\{scene\.stations\[i \+ 1\]\.id\}/);
  assert.match(page, /data-skip=\{scene\.stations\[i \+ 2\]\.id\}/);
  assert.equal(page.match(/<Dial at=\{i\} text=\{s\.dial\} \/>/g)?.length, 3, 'after a note, before a note, or at the foot of the card');
  // global.css moves every `.skip` off the screen, because it is also the link to the main text.
  assert.match(page, /\.scene-card \.skip \{ position: static;/);
  const dials = (slug: string) => loadScenes().find((x) => x.slug === slug)!.stations.filter((s) => s.dial).map((s) => s.id);
  assert.deepEqual(dials('capernaum'), ['roof', 'opening', 'room']);
  assert.deepEqual(dials('philippi'), ['midnight', 'quake', 'here', 'house']);
});

test('a speech that runs over two verses of a stop keeps both quotation marks', () => {
  const forum = loadScenes().find((s) => s.slug === 'philippi')!.stations.find((s) => s.id === 'forum')!;
  const text = (ref: string) => forum.verses.find((v) => v.refEn === ref)!;
  assert.match(text('Acts 16:20').en, /“These men/);
  assert.match(text('Acts 16:21').en, /being Romans\.”$/);
  assert.match(text('Acts 16:21').zh, /规矩。”$/);
});

// Acts 16:27 names a method. The scene gives its number and leaves its text out.
test('the Philippi scene does not print Acts 16:27', () => {
  const scene = loadScenes().find((s) => s.slug === 'philippi')!;
  assert.ok(scene.stations.every((s) => s.verses.every((v) => v.refEn !== 'Acts 16:27')));
  assert.doesNotMatch(JSON.stringify(scene), /拔刀|自杀|sword|kill/);
});

// Both mistakes look right in a software renderer and wrong on a phone.
test('scene shaders avoid what the GLSL rules leave undefined', () => {
  const dir = new URL('../src/scripts/scenes/', import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const code = readFileSync(new URL(file, dir), 'utf8');
    for (const [all, a, b] of code.matchAll(/\bsmoothstep\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g)) {
      assert.ok(Number(a) < Number(b), `${file}: ${all} needs the smaller edge first`);
    }
    const parts = code.split(/\nexport (?:function|class|const) /);
    for (const part of parts.filter((x) => x.includes('gl_PointCoord'))) {
      assert.match(part, /new T\.Points\(/, `${file}: gl_PointCoord only has a value in T.Points`);
    }
  }
});

// The story-line pack reads the ten stops of Bible_Timeline/First_Steps_Bilingual.md (src/lib/story.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadStoryStops } from '../src/lib/story.mjs';

test('the ten stops are read in the page order, in both languages, without Markdown', () => {
  const stops = loadStoryStops();
  assert.equal(stops.length, 10);
  assert.equal(stops[0].id, 'stop-creation');
  assert.equal(stops[9].id, 'stop-new-creation');
  for (const s of stops) {
    for (const t of [s.read, s.about]) assert.ok(t.zh && t.en, s.id);
    assert.ok(!/\]\(|\*\*/.test(s.about.zh + s.about.en + s.read.zh + s.read.en), `${s.id} keeps Markdown`);
  }
  assert.deepEqual(stops[6].read, { en: 'Background: 1 Maccabees 2:42–70', zh: '背景：马加比一书2:42–70' });
});

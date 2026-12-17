// The places pack reads the library page Maps/Bible_Places_Bilingual.md (src/lib/places.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPlaces } from '../src/lib/places.mjs';

test('every place on the page becomes a card with its reading and its note in both languages', () => {
  const places = loadPlaces();
  assert.equal(places.length, 25);
  for (const p of places) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    for (const t of [p.read, p.about]) assert.ok(t.zh && t.en, p.id);
    assert.ok(!/\]\(|\*\*/.test(p.about.zh + p.about.en), `${p.id} keeps Markdown`);
  }
  assert.deepEqual(places[0], {
    id: 'ur',
    en: 'Ur',
    zh: '吾珥',
    read: { en: 'Genesis 11:27–32', zh: '创世记 11:27–32' },
    about: places[0].about,
  });
});

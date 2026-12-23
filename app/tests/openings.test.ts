// The opening pictures (src/data/figures/openings.ts): each belongs to a lesson, both compositions are
// there, and the counts in them agree with the text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { COUNTS, OPENING_IDS, TALL, WIDE, hasOpening, openingById } from '../src/data/figures/openings.ts';

const arts = OPENING_IDS.map((id) => ({ id, ...openingById(id) }));
const both = arts.flatMap((a) => [{ id: `${a.id} wide`, art: a.wide, box: WIDE }, { id: `${a.id} tall`, art: a.tall, box: TALL }]);
const count = (art: string, what: RegExp) => [...art.matchAll(what)].length;

test('the opening pictures belong to lessons that exist', () => {
  assert.equal(OPENING_IDS.length, 401);
  for (const id of OPENING_IDS) assert.ok(existsSync(new URL(`../src/content/lessons/${id}.md`, import.meta.url)), id);
  assert.ok(hasOpening('curious/52-hagar'));
  for (const id of ['curious/no-such-lesson', '52-hagar', 'toString', '']) assert.equal(hasOpening(id), false, id);
  assert.throws(() => openingById('curious/no-such-lesson'), /No opening picture for the lesson "curious\/no-such-lesson".*curious\/52-hagar/);
});

test('every picture has the red thread, no broken numbers, no words and no colours of its own', () => {
  for (const { id, art } of both) {
    assert.match(art, /class="thread"/, id);
    assert.doesNotMatch(art, /NaN|undefined|Infinity/, id);
    assert.doesNotMatch(art, /<text|<image|href|style=|#[0-9a-f]{3,6}|\bid=/i, id);
  }
});

test('every class in the pictures has a colour in the component', () => {
  const css = readFileSync(new URL('../src/components/Opening.astro', import.meta.url), 'utf8');
  for (const { id, art } of both) for (const [, cls] of art.matchAll(/<path class="([^"]+)"/g)) assert.ok(css.includes(`.opening-art .${cls.replace(' ', '.')} {`), `${id}: ${cls}`);
});

test('the pictures are the same on every build and small enough for a phone', () => {
  for (const a of arts) {
    assert.deepEqual(openingById(a.id), { ref: a.ref, wide: a.wide, tall: a.tall });
    assert.ok(a.wide.length + a.tall.length < 200_000, `${a.id}: ${a.wide.length + a.tall.length}`);
  }
});

test('the counts agree with Genesis 18:24-32 and 24:10', () => {
  assert.deepEqual(COUNTS, [50, 45, 40, 30, 20, 10]);
  for (const { id, art } of both) {
    if (id.includes('86-abraham-pleads')) assert.deepEqual([...art.matchAll(/data-count="(\d+)"><path class="ink" d="([^"]*)"/g)].map(([, n, d]) => [Number(n), count(d, /M/g)]), COUNTS.map((n) => [n, n]), id);
    if (id.includes('63-isaac-and-rebekah')) assert.equal(count(art, /data-camel/g), 10, id);
  }
});

test('the pictures from Joseph on are smaller, and their counts agree with the text', () => {
  const later = arts.slice(arts.findIndex((a) => a.id === 'curious/29-joseph'));
  assert.equal(later.length, 391);
  for (const a of later) assert.ok(a.wide.length + a.tall.length < 100_000, `${a.id}: ${a.wide.length + a.tall.length}`);
  // Matthew 10:29: two sparrows for one coin.
  for (const { id, art } of both) if (id.includes('63-does-god-care')) assert.equal(count(art, /data-c="sparrow"/g), 2, id);
  // Matthew 10:29: "Not one of them falls": here there is one sparrow, on a roof.
  for (const { id, art } of both) if (id.includes('16-hell-and-judgment')) assert.equal(count(art, /data-c="sparrow"/g), 1, id);
  // Genesis 18:22 and 19:1: two of the three visitors go on to Sodom, and Abraham still stands there.
  for (const { id, art } of both) if (id.includes('44-those-who-never-heard')) assert.equal(count(art, /data-c="goes"/g), 2, id);
  // John 21:2: seven disciples are in the boat.
  for (const { id, art } of both) if (id.includes('39-the-unforgivable-sin')) assert.equal(count(art, /data-c="fisher"/g), 7, id);
  // John 20:24-25: Thomas and the other disciples. Without Judas and Thomas ten of the twelve are left.
  for (const { id, art } of both) if (id.includes('27-can-miracles')) assert.deepEqual([count(art, /data-c="disciple"/g), count(art, /data-c="thomas"/g)], [10, 1], id);
  // Galatians 1:18-19: Paul stays with Peter, and of the other apostles he sees only James.
  for (const { id, art } of both) if (id.includes('53-did-jesus-exist')) assert.deepEqual([count(art, /data-c="talks"/g), count(art, /data-c="james"/g)], [2, 1], id);
  // John 11:19: Martha and Mary, with their friends round them.
  for (const { id, art } of both) if (id.includes('25-what-happens-after')) assert.equal(count(art, /data-c="sister"/g), 2, id);
  // Leviticus 5:7: two turtledoves or two young pigeons. Numbers 27:1: five daughters of Zelophehad. 1 Samuel 1:4: Peninnah has sons and daughters, so at least four children eat.
  for (const { id, art } of both) if (id.includes('38-why-animal')) assert.equal(count(art, /data-c="dove"/g), 2, id);
  for (const { id, art } of both) if (id.includes('64-how-does-the-bible-see')) assert.equal(count(art, /data-c="sister"/g), 5, id);
  for (const { id, art } of both) if (id.includes('47-polygamy')) assert.equal(count(art, /data-c="child"/g), 4, id);
  // Acts 15:39-40: Barnabas and Mark go by sea, Paul and Silas by land. Matthew 11:29: the yoke is for two animals, and two graze beside it.
  for (const { id, art } of both) if (id.includes('26-why-so-many')) assert.deepEqual([count(art, /data-c="by-sea"/g), count(art, /data-c="by-land"/g)], [2, 2], id);
  for (const { id, art } of both) if (id.includes('18-will-i-lose')) assert.equal(count(art, /data-c="ox"/g), 2, id);
  // Acts 2:5-11: visitors from many lands; the wide and the tall picture show the same seven.
  for (const { id, art } of both) if (id.includes('24-is-christianity-western')) assert.equal(count(art, /data-c="visitor"/g), 7, id);
  // Matthew 28:16: the eleven disciples; two of them stand apart. The lesson on ancient books sets four books side by side.
  for (const { id, art } of both) if (id.includes('09-did-jesus-rise')) assert.equal(count(art, /data-c="eleven"/g), 11, id);
  for (const { id, art } of both) if (id.includes('20-the-bible-and-other')) assert.equal(count(art, /data-c="book"/g), 4, id);
  // Matthew 11:2: John sends two of his disciples.
  for (const { id, art } of both) if (id.includes('new/07-doubt')) assert.equal(count(art, /data-c="messenger"/g), 2, id);
  // The lesson suggests four steps: four stones lie in the brook. Luke 17:15-17: one of the ten turns back, and the other nine go on.
  for (const { id, art } of both) if (id.includes('new/92-first-year')) assert.equal(count(art, /data-c="step"/g), 4, id);
  for (const { id, art } of both) if (id.includes('new/39-giving-thanks')) assert.deepEqual([count(art, /data-c="nine"/g), count(art, /data-c="one"/g)], [9, 1], id);
  // John 6:13: twelve baskets. Mark 14:13: two disciples meet the man with the jar. John 20:3: two run to the tomb.
  for (const { id, art } of both) if (id.includes('new/112-john')) assert.equal(count(art, /data-c="basket"/g), 12, id);
  for (const { id, art } of both) if (id.includes('new/24-mark')) assert.equal(count(art, /data-c="disciple"/g), 2, id);
  for (const { id, art } of both) if (id.includes('new/114-john')) assert.equal(count(art, /data-c="runner"/g), 2, id);
  // Nehemiah 8:4: thirteen men stand beside Ezra.
  for (const { id, art } of both) if (id.includes('new/44-listening')) assert.equal(count(art, /data-c="beside"/g), 13, id);
  // 1 Samuel 16:10: seven sons of Jesse.
  for (const { id, art } of both) if (id.includes('new/121-caring')) assert.equal(count(art, /data-c="son"/g), 7, id);
  // Luke 12:6: five sparrows.
  for (const { id, art } of both) if (id.includes('new/73-where')) assert.equal(count(art, /data-c="sparrow"/g), 5, id);
  // Joshua 4:3: twelve stones.
  for (const { id, art } of both) if (id.includes('159-joshua')) assert.equal(count(art, /data-c="stone"/g), 12, id);
  for (const { id, art } of both) {
    // 1 Kings 10:19-20: twelve lions on the six steps, and two beside the armrests.
    if (id.includes('42-solomon')) assert.equal(count(art, /data-c="lion"/g), 14, id);
    // 1 Kings 11:30: the new garment is torn into twelve pieces.
    if (id.includes('134-the-kingdom-divided')) assert.equal(count(art, /data-c="piece"/g), 12, id);
    // 1 Kings 22:6: about four hundred prophets. Each has a robe and a head.
    if (id.includes('150-micaiah')) assert.equal(count(art.match(/data-c="prophets" d="([^"]*)"/)![1], /M/g), 400, id);
    // 2 Chronicles 26:17: Azariah and eighty priests.
    if (id.includes('101-uzziah')) assert.equal(count(art, /data-c="priest"/g), 81, id);
    // Matthew 25:1: ten women wait.
    if (id.includes('83-matthew-25')) assert.equal(count(art, /data-c="waiting"/g), 10, id);
    // Acts 27:29: four anchors from the stern.
    if (id.includes('58-paul-to-rome')) assert.equal(count(art, /data-c="anchor"/g), 4, id);
    // Acts 11:12: six brothers go with Peter to the house of Cornelius.
    if (id.includes('95-peter-and-cornelius')) assert.equal(count(art, /data-c="brother"/g), 6, id);
    // Galatians 5:22-23: nine fruits. Acts 17:10: Paul and Silas leave. Exodus 25:37 and Leviticus 24:5: seven lamps and twelve loaves.
    if (id.includes('new/136-galatians')) assert.equal(count(art, /data-c="fruit"/g), 9, id);
    if (id.includes('new/137-1-thessalonians')) assert.equal(count(art, /data-c="leaves"/g), 2, id);
    if (id.includes('new/140-hebrews')) assert.deepEqual([count(art, /data-c="lamp"/g), count(art, /data-c="loaf"/g)], [7, 12], id);
    // The lesson explains ten words: one stone for each.
    if (id.includes('23-common-words')) assert.equal(count(art, /data-c="stone"/g), 10, id);
  }
});

test('the counts in the pictures on the life of Jesus agree with the text', () => {
  const counts: [string, RegExp, number][] = [
    ['49-temptation-in-the-wilderness', /data-c="day"/g, 40], // Matthew 4:2
    ['118-wedding-at-cana', /data-c="jar"/g, 6], // John 2:6
    ['119-the-paralysed-man', /data-c="carrier"/g, 4], // Mark 2:3
    ['125-feeding-the-five-thousand', /data-c="loaf"/g, 5], // John 6:9
    ['125-feeding-the-five-thousand', /data-c="fish"/g, 2],
    ['121-pool-of-bethesda', /data-c="porch"/g, 5], // John 5:2
    ['122-ten-lepers', /data-c="man"/g, 10], // Luke 17:12
    ['36-the-twelve', /data-c="apostle"/g, 12], // Luke 6:13
    ['53-i-am-sayings', /data-c="saying"/g, 7], // John 6:35; 8:12; 10:9, 11; 11:25; 14:6; 15:5
    ['113-jesus-washes-feet', /data-c="guest"/g, 12], // Mark 14:17
    ['153-judas-iscariot', /data-c="guest"/g, 12],
    ['13-the-empty-tomb', /data-c="woman"/g, 5], // Luke 24:10: three names and "the other women"
    ['169-the-widows-offering', /data-c="coin"/g, 2], // Mark 12:42
  ];
  for (const [name, what, n] of counts) {
    const drawn = both.filter(({ id }) => id.includes(name));
    assert.equal(drawn.length, 2, name);
    for (const { id, art } of drawn) assert.equal(count(art, what), n, `${id}: ${what}`);
  }
});

test('counted people, camels, tents and houses stay inside the view box, so no box can cut them', () => {
  for (const { id, art, box } of both) for (const [, x, y] of art.matchAll(/translate\(([-\d.]+) ([-\d.]+)\)/g)) assert.ok(Number(x) > 0 && Number(x) < box.w && Number(y) > 0 && Number(y) < box.h, `${id}: ${x} ${y}`);
  for (const { id, art, box } of both) for (const [, part] of art.matchAll(/<g data-c[^>]*>(.*?)<\/g>/g)) for (const [, x, y] of part.matchAll(/([-\d.]+) ([-\d.]+)(?=[LZ])/g)) assert.ok(Number(x) >= 0 && Number(x) <= box.w && Number(y) >= 0 && Number(y) <= box.h, `${id}: ${x} ${y}`);
});

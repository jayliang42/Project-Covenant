// The five drawings of src/data/figures/acts2.ts: the numbers and the words in them follow the Bible text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById, type Sheet } from '../src/data/figures/index.ts';
import { ROUNDS } from '../src/data/figures/acts2.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };
const ALL = ['ten-plagues', 'feast-year', 'balaam-donkey', 'seven-days', 'judges-cycle'];

test('who hardens Pharaoh’s heart follows the verse each time', () => {
  // Exodus 7:22, 8:15, 8:19, 8:32, 9:7, 9:12, 9:34, 10:20, 10:27. The tenth has no such line in 12:29-30.
  const text = ['is', 'he', 'is', 'he', 'is', 'Yahweh', 'he', 'Yahweh', 'Yahweh'];
  const f = sheet('ten-plagues');
  assert.equal(f.facts.length, 10);
  text.forEach((who, i) => {
    const { zh, en } = f.facts[i].text;
    const said = en.includes('Yahweh hardens') ? 'Yahweh' : /hardens? (his|their) heart/.test(en) ? 'he' : /heart is (hardened|stubborn)/.test(en) ? 'is' : '?';
    assert.equal(said, who, f.facts[i].name.en);
    assert.equal(zh.includes('耶和华使法老的心刚硬'), who === 'Yahweh', f.facts[i].name.zh);
    assert.equal(zh.includes('硬着心'), who === 'he', f.facts[i].name.zh);
    // The words beside his seat say the same.
    const beside = f.labels.find((l) => l.kind === 'note' && l.facts?.[0] === i + 1)!.text.en;
    assert.equal(beside.startsWith('Yahweh'), who === 'Yahweh');
    assert.equal(beside.startsWith('hardened'), who === 'he');
  });
  assert.doesNotMatch(f.facts[9].text.en, /harden/);
});

test('the plagues leave out what Pharaoh offers, because a later question asks for it', () => {
  assert.doesNotMatch(JSON.stringify(sheet('ten-plagues').facts), /sacrifice|献祭|祭祀|little ones|妇人|壮年|flocks|羊群/);
});

test('the feasts have the dates of Leviticus 23', () => {
  const f = sheet('feast-year');
  const dates: [string, string][] = [['Passover', '正月十四日'], ['Unleavened Bread', '正月十五日'], ['The day of trumpets', '七月初一'], ['Day of Atonement', '七月初十'], ['Booths', '七月十五日']];
  for (const [name, date] of dates) assert.ok(f.facts.find((x) => x.name.en === name)!.text.zh.includes(date), name);
  assert.match(f.facts.find((x) => x.name.en === 'Feast of Weeks')!.text.zh, /五十天/);
});

test('the sword is hidden until the reader taps, once for each thing seen', () => {
  const f = sheet('balaam-donkey');
  for (const n of [1, 2, 3, 4, 5]) for (const what of ['tap', 'torn']) assert.equal(f.art.split(`data-${what}="${n}"`).length, 2, `${what} ${n}`);
});

test('they go round Jericho once on six days and seven times on the seventh', () => {
  assert.deepEqual(ROUNDS, [1, 1, 1, 1, 1, 1, 7]);
  const f = sheet('seven-days');
  const loops = ROUNDS.map((_, d) => new RegExp(`<g data-step="${d + 2}">((?:<path class="thread"[^>]+>)+)</g>`).exec(f.art)![1].split('<path').length - 1);
  assert.deepEqual(loops, ROUNDS);
  assert.deepEqual(f.facts.slice(1, 8).map((x) => x.mark), ['1', '2', '3', '4', '5', '6', '7']);
  // Seven priests with seven horns (Joshua 6:4).
  assert.equal(f.art.split('href="#a2-horn"').length - 1, 7);
});

test('the years in the circle of the judges are those of Judges 3', () => {
  assert.deepEqual(sheet('judges-cycle').facts.map((x) => x.mark).filter((m) => /^\d+$/.test(m!)), ['8', '40', '18', '80']);
});

test('drawings that wait for a button have one for every step', () => {
  for (const id of ALL) { const f = sheet(id); if (f.asks) for (const x of f.facts) assert.ok(x.ask && x.mark, `${id}: ${x.name.en}`); }
});

test('a piece that is drawn once and used again has its colours with it', () => {
  for (const id of ALL) {
    const { art } = sheet(id);
    const stored = new Set([...art.matchAll(/<g id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, name] of art.matchAll(/href="#([^"]+)"/g)) assert.ok(stored.has(name), `${id}: ${name}`);
    assert.doesNotMatch(/<defs>.*<\/defs>/s.exec(art)?.[0] || '', /class="/, id);
  }
});

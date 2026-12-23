// The four drawings of src/data/figures/acts8.ts: names and order are those of the text, and no answer is given away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById, type Sheet } from '../src/data/figures/index.ts';
import { LISTS } from '../src/data/figures/acts8.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };
const words = (id: string) => JSON.stringify({ ...figureById(id), art: '' });

test('the four lists of the twelve stand in the order of the text, and Acts has eleven names', () => {
  const EN = ['', 'Peter', 'Andrew', 'James', 'John', 'Philip', 'Bartholomew', 'Thomas', 'Matthew', 'James of Alphaeus', 'Thaddaeus or Judas of James', 'Simon the Zealot', 'Judas Iscariot'];
  const order = LISTS.map((l) => l.men.map((n) => EN[n]).join(', '));
  assert.deepEqual(order, [
    'Peter, Andrew, James, John, Philip, Bartholomew, Thomas, Matthew, James of Alphaeus, Thaddaeus or Judas of James, Simon the Zealot, Judas Iscariot',
    'Peter, James, John, Andrew, Philip, Bartholomew, Matthew, Thomas, James of Alphaeus, Thaddaeus or Judas of James, Simon the Zealot, Judas Iscariot',
    'Peter, Andrew, James, John, Philip, Bartholomew, Matthew, Thomas, James of Alphaeus, Simon the Zealot, Thaddaeus or Judas of James, Judas Iscariot',
    'Peter, John, James, Andrew, Philip, Thomas, Bartholomew, Matthew, James of Alphaeus, Simon the Zealot, Thaddaeus or Judas of James',
  ]);
  // The colours tell the truth: each group of four has the same men in every list.
  for (const { men } of LISTS) men.forEach((n, i) => assert.equal(Math.floor((n - 1) / 4), Math.floor(i / 4)));
  assert.doesNotMatch(words('twelve-names'), /用人|作众人|servant|greatest/);
});

test('the seven sayings follow the Gospel of John, one line without a break', () => {
  const f = sheet('seven-i-am');
  assert.deepEqual(f.labels.map((l) => l.knot), ['6:35', '8:12', '10:9', '10:11', '11:25', '14:6', '15:5']);
  const lines = [...f.art.matchAll(/class="a8-pull" d="M(-?[\d.]+ [\d.]+)[^"]*?L(-?[\d.]+ [\d.]+)"/g)];
  assert.equal(lines.length, 7);
  lines.slice(1).forEach((m, i) => assert.equal(m[1], lines[i][2]));
  assert.doesNotMatch(words('seven-i-am'), /朋友|friend/);
});

test('the man in John 9 is asked in the order of the text, and the last question stays open', () => {
  assert.deepEqual(sheet('who-asked').facts.map((x) => x.refs[0]), ['John 9:8-11', 'John 9:13-17', 'John 9:18-23', 'John 9:24-34', 'John 9:35-38']);
  assert.doesNotMatch(words('who-asked'), /瞎子|John 9:4|We see|谁犯了罪/);
});

test('the days of John 11 have the two numbers of the text, and what the council feared is not told', () => {
  const f = sheet('bethany-days');
  assert.deepEqual(f.facts.map((x) => x.refs[0]), ['John 11:1-3', 'John 11:5-6', 'John 11:7-15', 'John 11:17-23', 'John 11:32-35', 'John 11:41-44', 'John 11:45-53']);
  assert.doesNotMatch(words('bethany-days'), /罗马|Roman|11:48|地土/);
});

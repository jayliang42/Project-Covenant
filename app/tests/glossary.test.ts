// "Words in this lesson" and the underlined glossary words share one matcher (src/lib/rehype-glossary.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { termsIn } from '../src/lib/rehype-glossary.mjs';
import { loadGlossary, plainText } from '../src/lib/glossary.mjs';

test('definitions are plain text, without Markdown links', () => {
  assert.equal(plainText('因着[恩典](#grace)和**信心**'), '因着恩典和信心');
  for (const t of loadGlossary().terms) assert.ok(!/\]\(|\*\*/.test(t.defZh + t.defEn), t.id);
});

test('新约 meaning the new covenant is not taken for the New Testament', () => {
  for (const s of [
    '我要与以色列家和犹大家另立新约。',
    '这杯是用我血所立的新约。',
    '教会也在这新约里吗？',
    '写在心上的新约。',
    '神叫他们能承当这新约的执事。',
    '耶利米听见新约的应许。',
    '29 章（给被掳之人的信）、31 章（新约）。',
    '新约是与以色列家和犹大家立的。',
    '既说新约，就以前约为旧了。',
  ]) assert.ok(!termsIn(s).includes('new-testament'), s);
});

test('新约 meaning the New Testament still counts', () => {
  for (const s of ['新约引用这句话。', '新约里的书信', '列出的新约书卷', '最早的新约残片']) assert.ok(termsIn(s).includes('new-testament'), s);
});

test('at most five words, in the order they first appear, from Chinese lines only', () => {
  const md = '## 标题里的恩典不算\n\nGrace and faith in English do not count.\n\n恩典，信心，祷告，悔改，福音，教会，十字架。';
  const words = termsIn(md);
  assert.equal(words.length, 5);
  assert.equal(words[0], termsIn('恩典')[0]);
});

test('a word inside a Bible book name or a church tradition is not taken', () => {
  assert.deepEqual(termsIn('使徒行传'), []);
  assert.deepEqual(termsIn('马太福音'), []);
  assert.deepEqual(termsIn('士师记'), []);
  assert.deepEqual(termsIn('出埃及记'), []);
  assert.deepEqual(termsIn('圣公会、卫理公会、长老会和梵蒂冈第二次大公会议'), []);
  assert.deepEqual(termsIn('使徒保罗传福音'), ['apostle', 'gospel']);
  assert.deepEqual(termsIn('底波拉作士师'), ['judge']);
  assert.deepEqual(termsIn('长老和执事'), ['elder', 'deacon']);
});

test('永生 meaning "living" is not taken for eternal life', () => {
  for (const s of ['你是基督，是永生神的儿子', '我指着永生的耶和华起誓', '永生的神']) assert.ok(!termsIn(s).includes('eternal-life'), s);
  assert.ok(termsIn('叫一切信他的，不致灭亡，反得永生').includes('eternal-life'));
});

test('人子啊 addressing Ezekiel is not taken for the title Son of Man', () => {
  assert.ok(!termsIn('他对我说：“人子啊，你站起来”').includes('son-of-man'));
  assert.ok(termsIn('人子来，并不是要受人的服事').includes('son-of-man'));
});

test('the last day of a feast and a church fasting season are not taken for the glossary senses', () => {
  assert.ok(!termsIn('节期的末日，就是最大之日').includes('last-day'));
  assert.ok(!termsIn('住棚节的末日，耶稣站着').includes('last-day'));
  assert.ok(termsIn('在末日我要叫他复活').includes('last-day'));
  assert.ok(!termsIn('一个禁食节期：大斋期').includes('festivals'));
  assert.ok(termsIn('耶和华的节期').includes('festivals'));
});

test('巴力 and 拉比 inside a personal name are not linked', () => {
  assert.ok(!termsIn('基甸又叫耶路巴力').includes('baal'));
  assert.ok(termsIn('若巴力是神，就当顺从巴力').includes('baal'));
  assert.ok(!termsIn('底波拉是拉比多的妻').includes('rabbi'));
  assert.ok(termsIn('拉比，在哪里住').includes('rabbi'));
});

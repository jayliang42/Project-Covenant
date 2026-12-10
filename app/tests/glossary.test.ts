// "Words in this lesson" and the underlined glossary words share one matcher (src/lib/rehype-glossary.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { termsIn } from '../src/lib/rehype-glossary.mjs';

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

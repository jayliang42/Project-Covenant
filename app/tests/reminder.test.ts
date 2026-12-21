import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTime, reminderText } from '../src/scripts/reminder.ts';

test('reminder time is read as hours and minutes', () => {
  assert.deepEqual(parseTime('20:00'), { hour: 20, minute: 0 });
  assert.deepEqual(parseTime('7:05'), { hour: 7, minute: 5 });
  for (const bad of ['24:00', '12:60', '8pm', '', '12:5']) assert.equal(parseTime(bad), null, bad);
});

test('reminder text follows the reading language', () => {
  assert.match(reminderText('zh')[1], /复习/);
  assert.doesNotMatch(reminderText('zh')[1], /review/);
  assert.match(reminderText('en')[1], /review/);
  assert.doesNotMatch(reminderText('en')[1], /复习/);
  const both = reminderText('both');
  assert.match(both[1], /复习/);
  assert.match(both[1], /review/);
});

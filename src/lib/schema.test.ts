import assert from 'node:assert/strict';
import test from 'node:test';
import { chapterSchema, unknownTopics } from './schema.ts';

const q = { q: 'ถาม', options: ['ก', 'ข'], answer: 'B', why: 'เพราะ', topic: 'One' };

test('a chapter needs only a title', () => {
  assert.deepEqual(chapterSchema.parse({ title: 'T' }), { title: 'T', draft: false, pretest: [], posttest: [], links: [] });
  assert.equal(chapterSchema.safeParse({}).success, false);
  assert.equal(chapterSchema.parse({ title: 'T', due: new Date('2027-01-20') }).due, '2027-01-20'); // YAML hands over a date
});
test('mistakes in questions are refused', () => {
  const ok = (change: object) => chapterSchema.safeParse({ title: 'T', pretest: [{ ...q, ...change }] }).success;
  assert.equal(ok({}), true);
  assert.equal(ok({ picture: 'robot-ways' }), true);
  assert.equal(ok({ answer: 'C' }), false); // only two options
  assert.equal(ok({ why: undefined }), false);
  assert.equal(ok({ wyh: 'x' }), false); // misspelled name
});
test('a topic must match a heading', () => {
  const parsed = chapterSchema.parse({ title: 'T', pretest: [q, { ...q, topic: 'Two' }, { ...q, topic: 'Two' }] });
  assert.deepEqual(unknownTopics(['One'], parsed.pretest), ['Two']);
});

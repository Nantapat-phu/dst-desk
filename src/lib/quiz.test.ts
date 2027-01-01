import assert from 'node:assert/strict';
import test from 'node:test';
import { analyse, clock, fresh, isShown, mark, pick, type Question, type Run } from './quiz.ts';

const ask = (id: string, chapter: string, topic: string, answer = 0): Question => ({ id, q: id, options: ['ก', 'ข', 'ค'], answer, why: '', topic, read: `/${chapter}/#${topic}`, chapter, course: 'C' });
const all = [ask('1', 'A', 'x'), ask('2', 'A', 'x'), ask('3', 'A', 'y', 1), ask('4', 'B', 'x'), ask('5', 'B', 'z')];
const run = (answers: Record<string, number>, ids = Object.keys(answers)): Run => mark({ ...fresh(ids), answers }, all);

test('marks right, wrong and skipped', () => {
  assert.deepEqual(run({ 1: 0, 2: 2, 3: 1 }, ['3', '2', '1', '4']).result, { right: 2, missed: ['/A/#x', '/B/#x'] });
});
test('picks without repeats and without touching the list', () => {
  const ids = all.map((x) => x.id), got = pick(ids, 3);
  assert.equal(new Set(got).size, 3);
  assert.deepEqual(ids, ['1', '2', '3', '4', '5']);
  assert.deepEqual(pick(ids, 10).toSorted(), ids);
  const first = new Map<string, number>();
  for (let i = 0; i < 5000; i++) { const [x] = pick(ids, 1); first.set(x, (first.get(x) ?? 0) + 1); }
  for (const id of ids) assert.ok(Math.abs(first.get(id)! - 1000) < 200, `${id} came first ${first.get(id)} times`);
});
test('an answer shows at once only when asked to, and then stays shown', () => {
  const r = { ...fresh(['1', '2']), answers: { 1: 0 }, shown: { 2: true as const } };
  assert.deepEqual([isShown(r, '1', true), isShown(r, '1', false), isShown(r, '2', false)], [true, false, true]);
});
test('a post-test is analysed by topic and compared with the pre-test', () => {
  const pre = run({ 1: 1, 2: 1, 3: 1 }), { rows, facts } = analyse(run({ 1: 0, 2: 1, 3: 1 }), all, 'post', { before: [pre, all] });
  assert.deepEqual(rows.map((r) => [r.title, r.right, r.state, r.before, r.read.length]), [['x', 1, 'Almost there', [0, 2], 1], ['y', 1, 'Solid', [1, 1], 0]]);
  assert.deepEqual(facts, [['แม่นแล้ว', ['y']], ['ควรอ่านซ้ำ', ['x']], ['เทียบกับ Pre-test', ['ถูกเพิ่มขึ้น 1 ข้อ']]]);
});
test('a retry of fewer questions is not compared as a whole', () => {
  assert.deepEqual(analyse(run({ 2: 0 }), all, 'post', { before: [run({ 1: 0, 2: 1, 3: 1 }), all] }).facts, [['แม่นแล้ว', ['x']]]);
});
test('an exam is analysed by chapter, with time and skipped questions', () => {
  const { rows, facts } = analyse(run({ 4: 0, 1: 1, 3: 1 }, ['5', '4', '3', '1']), all, 'exam', { seconds: 90, limit: 300 });
  assert.deepEqual(rows.map((r) => [r.title, r.right, r.cells]), [['A', 1, ['wrong', 'right']], ['B', 1, ['right', 'none']]]);
  assert.deepEqual(facts, [['แม่นแล้ว', ['y', 'x']], ['ควรอ่านซ้ำ', ['x', 'z']], ['เวลาที่ใช้', ['1:30 จาก 5:00 นาที เฉลี่ยข้อละ 23 วินาที']], ['ไม่ได้ตอบ', ['1 ข้อ']]]);
  assert.deepEqual(analyse(run({ 1: 0, 2: 0, 4: 1 }), all, 'exam').facts, [['แม่นที่สุด', ['A ถูก 2 จาก 2']], ['ควรอ่านซ้ำก่อน', ['B ถูก 0 จาก 1']]]);
});
test('clock', () => assert.deepEqual([clock(0), clock(65), clock(1200)], ['0:00', '1:05', '20:00']));

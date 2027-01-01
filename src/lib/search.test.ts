import assert from 'node:assert/strict';
import test from 'node:test';
import { search, sections, type Entry } from './search.ts';

const entry = (title: string, lines: string[] = [], more: Partial<Entry> = {}): Entry => ({ title, about: lines[0] ?? '', lines, url: '', picture: 'ml', theme: '', ...more });
const all = [
  entry('Computer Security', [], { about: 'ITDS271, Fri 9:00, IT322' }),
  entry('Chapter 1: Defense in layers', ['ป้องกันหลายชั้น', 'ลดความเสี่ยง ก่อนเกิดเหตุ', 'risk goes down'], { near: 'Computer Security' }),
  entry('Chapter 1: Four ways to handle risk', ['ทำน้ำหนักให้เบา'], { near: 'Computer Security' }),
];
const titles = (q: string) => search(all, q).map((x) => x.title);

test('finds a course by name, code, day and room', () => { for (const q of ['computer', 'itds271', 'FRI', 'it322']) assert.equal(titles(q)[0], 'Computer Security', q); });
test('finds Thai inside a sentence and shows that line', () => assert.deepEqual(search(all, 'ความเสี่ยง').map((x) => x.about), ['ลดความเสี่ยง ก่อนเกิดเหตุ']));
test('both ways to write sara am match', () => assert.deepEqual([titles('น้ำ'), titles('น้ํา')], [[all[2].title], [all[2].title]]));
test('a match in the title comes first', () => assert.deepEqual(titles('risk'), [all[2].title, all[1].title]));
test('every word must match, and the course name helps', () => {
  assert.deepEqual(titles('security risk'), [all[2].title, all[1].title]);
  assert.deepEqual(titles('security'), ['Computer Security']);
  assert.deepEqual([titles('risk banana'), titles('  '), titles('.*')], [[], [], []]);
});
test('markdown becomes plain lines, cut at headings but not inside code', () => assert.deepEqual(
  sections('intro\n\n## One\n\n> key *point*\n\n- **Term**\n  - see [the site](https://x.y)\n- [ ] tick `<b>`\n\n## Two\n```\n## not a heading\n```\n| a | b |\n|---|---|\n| c | d |\n<div class="x">box</div>'),
  [['intro'], ['key point', 'Term', 'see the site', 'tick <b>'], ['## not a heading', 'a b', 'c d', 'box']]));

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { away, curve, middle, nearest, side, tally, train, type Point } from './fit.ts';

test('training parts two groups', () => {
  const points: Point[] = [[0, 0], [.2, .1], [.8, .9], [1, 1]], labels = [false, false, true, true], line = train(points, labels, [1, -1, 0], 20).at(-1)!;
  assert.deepEqual(points.map((p) => side(line, p)), labels);
});

test('a curve of degree n goes through n + 1 points', () => {
  const points: Point[] = [[-1, 2], [0, 5], [1, 1]];
  assert.ok(away(points, curve(points, 2)) < 1e-9);
  assert.ok(away(points, curve(points, 1)) > .5);
});

test('grouping and counting', () => {
  const points: Point[] = [[0, 0], [2, 0], [10, 0]], owner = nearest(points, [[1, 1], [9, 1]]);
  assert.deepEqual(owner, [0, 0, 1]);
  assert.deepEqual(middle(points, owner, [[1, 1], [9, 1]]), [[1, 0], [10, 0]]);
  assert.deepEqual(tally([90, 40], [60, 10], 50), { tp: 1, fn: 1, fp: 1, tn: 1 });
});

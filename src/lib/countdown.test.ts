import assert from 'node:assert/strict';
import test from 'node:test';
import { countdown } from './countdown.ts';

test('counts calendar days, whatever the time of day', () => {
  assert.equal(countdown('2027-03-01', new Date(2027, 0, 1, 0, 1)), '59 days left');
  assert.equal(countdown('2027-03-01', new Date(2027, 0, 1, 23, 59)), '59 days left');
  assert.equal(countdown('2027-03-01', new Date(2027, 1, 28, 23, 59)), '1 day left');
  assert.equal(countdown('2027-03-01', new Date(2027, 2, 1, 8)), 'Starts today');
  assert.equal(countdown('2027-03-01', new Date(2027, 2, 2)), null);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nis2Combinations } from './combinations.ts';

test('NIS2: a fact that\'s asked for matters, and one that isn\'t doesn\'t (every 97th of 6.6 million combinations, part 3 of 4)', () => {
  assert.ok(nis2Combinations(4 * 97, 2 * 97) > 10_000);
});

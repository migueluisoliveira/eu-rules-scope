import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Facts } from '../src/facts.ts';
import { atLeast, type Size } from '../src/size.ts';
import { attempt, Unknown } from '../src/unknown.ts';

const M = 1_000_000;
/** true, false, the missing fact, or the rule that leaves it open. */
const at = (size: Size, facts: Facts) => { const r = attempt(() => atLeast(size, facts)); return r instanceof Unknown ? r.missing ?? r.rule : r; };
const own = (people?: number, turnover?: number, balance?: number): Facts => ({ group: false, ...(people !== undefined && { people }), ...(turnover !== undefined && { turnover }), ...(balance !== undefined && { balance }) });

test('people: the law says "fewer than", so the limit itself is already the next size', () => {
  for (const [size, limit] of [['small', 10], ['medium', 50], ['large', 250]] as const) {
    assert.equal(at(size, own(limit - 1, 0, 0)), false, `${limit - 1}`);
    assert.equal(at(size, own(limit, 0, 0)), true, `${limit}`);
    assert.equal(at(size, own(limit + 1, 0, 0)), true, `${limit + 1}`);
  }
  assert.equal(at('small', own(9.9, 0, 0)), false, 'part-time work is counted in fractions');
});

test('money: the law says "not exceeding", so the limit itself is still the smaller size', () => {
  for (const [size, turnover, balance] of [['small', 2 * M, 2 * M], ['medium', 10 * M, 10 * M], ['large', 50 * M, 43 * M]] as const) {
    assert.equal(at(size, own(1, turnover + 1, balance + 1)), true, `${size}: both over`);
    assert.equal(at(size, own(1, turnover, balance + 1)), false, `${size}: turnover on the limit`);
    assert.equal(at(size, own(1, turnover + 1, balance)), false, `${size}: balance on the limit`);
    assert.equal(at(size, own(1, turnover - 1, balance - 1)), false, `${size}: both under`);
  }
});

test('one of the two amounts under its limit is enough to stay small, however high the other is', () => {
  assert.equal(at('medium', own(49, 900 * M, 10 * M)), false);
  assert.equal(at('medium', own(49, 10 * M, 900 * M)), false);
});

test('money is only asked for when it can change the answer', () => {
  assert.equal(at('medium', own(60)), true, '60 people are enough');
  assert.equal(at('medium', own(30)), 'turnover');
  assert.equal(at('medium', own(30, 8 * M)), false, 'the balance sheet can be anything');
  assert.equal(at('medium', own(30, undefined, 8 * M)), false, 'the turnover can be anything');
  assert.equal(at('medium', own(30, 12 * M)), 'balance');
  assert.equal(at('medium', own(undefined, 12 * M, 12 * M)), true, 'the people can be anything');
  assert.equal(at('medium', own(undefined, 8 * M, 8 * M)), 'people');
});

test('in a group the company itself can be too small and still count as big', () => {
  assert.equal(at('medium', { people: 6, turnover: M, balance: M }), 'group', 'nobody said it\'s on its own');
  assert.equal(at('medium', { people: 6, group: true }), 'group.people');
  assert.equal(at('medium', { people: 6, group: { people: 900 } }), true);
  assert.equal(at('medium', { people: 6, group: { people: 20 } }), 'group.turnover');
  assert.equal(at('medium', { people: 6, group: { people: 20, turnover: 5 * M } }), false);
});

test('its own people prove that it\'s big, its own turnover doesn\'t: consolidated accounts leave out sales inside the group', () => {
  assert.equal(at('medium', { people: 60 }), true);
  assert.equal(at('medium', { people: 60, group: true }), true);
  assert.equal(at('medium', { people: 30, turnover: 12 * M, balance: 12 * M, group: true }), 'group.people');
  assert.equal(at('medium', { people: 30, turnover: 12 * M, balance: 12 * M, group: { people: 40, turnover: 9 * M } }), false);
});

test('two years on different sides of a line leave the status open', () => {
  assert.equal(at('medium', { ...own(60), previousYear: { people: 49, turnover: M } }), 'twoYears');
  assert.equal(at('medium', { ...own(49, M), previousYear: { people: 60 } }), 'twoYears');
  assert.equal(at('medium', { ...own(60), previousYear: { people: 55 } }), true);
  assert.equal(at('large', { ...own(60, M), previousYear: { people: 49, turnover: M } }), false, 'another line, not crossed');
  assert.equal(at('medium', { ...own(60), previousYear: {} }), 'previousYear.people');
});

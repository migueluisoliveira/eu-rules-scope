import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFacts, Wrong } from '../src/facts.ts';

const refused = (input: unknown, why: RegExp) => assert.throws(() => readFacts(input), (e: Error) => e instanceof Wrong && why.test(e.message), JSON.stringify(input));

test('a typo is refused, because it would look like a fact nobody knows', () => {
  refused({ poeple: 3 }, /unknown field: poeple/);
  refused({ group: { poeple: 3 } }, /unknown field: poeple/);
  refused({ toString: 1 }, /unknown field: toString/);
});

test('impossible values are refused, not read as something else', () => {
  refused({ people: -1 }, /people has to be a number from 0 on/);
  refused({ people: '3' }, /people/);
  refused({ turnover: Infinity }, /turnover/);
  refused({ balance: null }, /Leave it out/);
  refused({ established: 'yes' }, /true or false/);
  refused({ kind: 'barber' }, /company, sole-trader, public/);
  refused({ previousYear: { people: -5 } }, /previousYear is wrong: people/);
  refused({ group: [3] }, /group has to hold/);
  refused({ previousYear: null }, /previousYear has to hold/);
  refused([], /one object/);
  refused(null, /one object/);
});

test('a group with fewer people than one of its companies is a mistake', () => {
  refused({ people: 30, group: { people: 20 } }, /fewer people/);
  readFacts({ people: 30, turnover: 9, group: { people: 30, turnover: 5 } });
});

test('nothing known is fine', () => assert.deepEqual(readFacts({}), {}));

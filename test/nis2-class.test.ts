import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFacts, type Facts } from '../src/facts.ts';
import { nis2Fines } from '../src/fines.ts';
import { nis2Class } from '../src/nis2-class.ts';
import { attempt, isUnknown } from '../src/unknown.ts';

const M = 1_000_000;
const facts = (more: Facts): Facts => readFacts({ kind: 'company', established: true, group: false, authority: 'none', onlyProvider: false, defenceOnly: false, servesPortugal: true, mainInPortugal: true, ...more });
const small = { people: 6, turnover: M, balance: M }, medium = { people: 60, turnover: 5 * M }, large = { people: 300 };
const says = (f: Facts) => { const c = attempt(() => nis2Class(f)); return isUnknown(c) ? `? ${c.missing ?? c.rule}` : `${c.value} ${c.rule}`; };

test('only Annex I and only above medium is essential by size. The original called every dentist essential', () => {
  assert.equal(says(facts({ types: ['healthcare'], ...large })), 'essential classLarge');
  assert.equal(says(facts({ types: ['healthcare'], ...medium })), 'important classRest');
  assert.equal(says(facts({ types: ['food'], ...large })), 'important classRest', 'Annex II is never essential by size');
  assert.equal(says(facts({ types: ['healthcare'], people: 60 })), '? turnover', '60 people can be above medium by money');
  assert.equal(says(facts({ types: ['food'], people: 60 })), 'important classRest', 'in Annex II that can\'t matter');
});

test('qualified trust services, top-level domains and DNS are essential with 5 people, other trust services aren\'t', () => {
  for (const id of ['trust-qualified', 'dns', 'top-level-domains']) assert.equal(says(facts({ types: [id], ...small })), 'essential classAnySize', id);
  assert.equal(says(facts({ types: ['trust'], ...small })), 'important classRest');
  assert.equal(says(facts({ types: ['trust'], ...large })), 'essential classLarge');
});

test('telecoms are essential from medium size on, one size earlier than the rest', () => {
  for (const id of ['telecom-network', 'telecom-service']) {
    assert.equal(says(facts({ types: [id], ...small })), 'important classRest');
    assert.equal(says(facts({ types: [id], people: 60 })), 'essential classTelecom', 'no turnover needed');
  }
});

test('what an authority said goes before what the size says, except downwards', () => {
  assert.equal(says(facts({ types: ['food'], ...medium, authority: 'essential' })), 'essential classTold');
  assert.equal(says(facts({ types: ['healthcare'], ...small, authority: 'important' })), 'important classTold');
  assert.equal(says(facts({ types: ['healthcare'], ...large, authority: 'important' })), 'essential classLarge', 'the law itself makes it essential');
  assert.equal(says(facts({ types: [], authority: 'critical' })), 'essential classCritical');
  const { authority: _, ...unasked } = facts({ types: ['food'], ...medium });
  assert.equal(says(unasked), '? authority', 'it could be a critical entity');
});

test('the only provider of a service: the CNCS decides the class, unless the size already does', () => {
  assert.equal(says(facts({ types: ['drinking-water'], ...small, onlyProvider: true })), '? classJudgment');
  assert.equal(says(facts({ types: ['drinking-water'], ...medium, onlyProvider: true })), 'important classRest');
  assert.equal(says(facts({ types: ['drinking-water'], ...large, onlyProvider: true })), 'essential classLarge');
});

test('a type that only the EU text lists doesn\'t change the class in Portugal', () => {
  assert.equal(says(facts({ types: ['medicine-maker', 'chemicals'], ...large })), 'important classRest');
});

test('an open class is thrown, so it can\'t be taken for one', () => {
  assert.throws(() => nis2Class(facts({ types: ['domain-registration'], ...small })), isUnknown);
});

test('disagreement: domain registration is in scope, but the law gives it no class', () => {
  assert.equal(says(facts({ types: ['domain-registration'], ...small })), '? classDomains');
  assert.equal(says(facts({ types: ['food', 'domain-registration'], ...medium })), '? classDomains', 'the food part doesn\'t settle it');
  assert.equal(says(facts({ types: ['food', 'domain-registration'], ...small, onlyProvider: true })), '? classDomains');
  assert.equal(says(facts({ types: ['domain-registration', 'dns'], ...small })), 'essential classAnySize');
});

test('with several types the strictest class counts, and one that\'s still open keeps it open', () => {
  assert.equal(says(facts({ types: ['food', 'healthcare'], ...large })), 'essential classLarge');
  assert.equal(says(facts({ types: ['food', 'cloud'], ...large, mainInPortugal: false })), 'important classRest', 'the cloud part is under another country\'s law');
  const { mainInPortugal: _, ...unasked } = facts({ types: ['food', 'cloud'], ...large });
  assert.equal(says(unasked), '? mainInPortugal');
  const { onlyProvider: __, ...unsaid } = facts({ types: ['trust', 'healthcare'], ...small });
  assert.equal(says(unsaid), '? onlyProvider', 'the healthcare part could be for the CNCS to class');
  const { established: ___, ...nowhere } = facts({ types: ['telecom-service', 'food'], ...small });
  assert.equal(says(nowhere), 'important classRest', 'the food part is too small, wherever it is');
});

const upTo = (f: Facts, value?: 'essential' | 'important') => nis2Fines(f, value).map(x => x.upTo);

test('the maximum is the higher of the amount and the share, not the sum and not the lower one', () => {
  assert.deepEqual(upTo({ turnover: 400 * M }, 'essential'), [10 * M, 5 * M, 45_000]);
  assert.deepEqual(upTo({ turnover: 500 * M + 100 }, 'essential'), [10 * M + 2, 5 * M + 1, 45_000]);
  assert.deepEqual(upTo({ turnover: 1000 * M }, 'important'), [14 * M, 7 * M, 45_000]);
  assert.deepEqual(upTo({ turnover: 400 * M }, 'important'), [7 * M, 3.5 * M, 45_000]);
});

test('without the turnover the share stays in the answer', () => {
  assert.deepEqual(nis2Fines({}, 'essential').map(f => f.share), [0.02, 0.01, undefined]);
  assert.deepEqual(nis2Fines({}, 'important').map(f => f.share), [0.014, 0.007, undefined]);
  assert.deepEqual(nis2Fines({}, 'essential').map(f => f.from), [2000, 1250, 875]);
  assert.deepEqual(nis2Fines({}, 'important').map(f => f.from), [1250, 875, 875]);
});

test('disagreement: the fine counts the company\'s own turnover, as Portugal does, not the group\'s, as NIS2 does', () => {
  assert.deepEqual(upTo({ turnover: 20 * M, group: { turnover: 9000 * M } }, 'essential'), [10 * M, 5 * M, 45_000]);
});

test('a sole trader has far lower maximums, the same in both classes, and nobody gets a fine without a class', () => {
  assert.deepEqual(nis2Fines({ kind: 'sole-trader', turnover: 900 * M }, undefined).map(f => [f.from, f.upTo]), [[350, 200_000], [250, 125_000], [250, 3750]]);
  assert.deepEqual(nis2Fines({ kind: 'company' }, undefined), []);
});

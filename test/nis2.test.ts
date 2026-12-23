import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TYPES } from '../src/annexes.ts';
import { readFacts, type Facts } from '../src/facts.ts';
import { nis2 } from '../src/nis2.ts';
import { attempt, Unknown } from '../src/unknown.ts';

const M = 1_000_000;
const facts = (more: Facts): Facts => readFacts({ kind: 'company', established: true, group: false, authority: 'none', onlyProvider: false, defenceOnly: false, servesPortugal: true, mainInPortugal: true, ...more });
const small = { people: 6, turnover: M, balance: M }, medium = { people: 60 }, large = { people: 300 };
/** "in" or "out" with the rules, or what's open: a missing fact or a rule. */
const says = (f: Facts) => { const v = attempt(() => nis2(f)); return v instanceof Unknown ? `? ${v.missing ?? v.rule}` : `${v.applies ? 'in' : 'out'} ${v.rules.join('+')}`; };
const without = (f: Facts, ...keys: (keyof Facts)[]) => Object.fromEntries(Object.entries(f).filter(([k]) => !keys.includes(k as keyof Facts))) as Facts;

test('a barber, a florist, a restaurant and an accountant aren\'t in the annexes (the original: "important entity, fine up to 7 million")', () => {
  assert.equal(says(facts({ types: [], people: 3 })), 'out nis2NoType');
  assert.equal(says(facts({ types: [], ...large })), 'out nis2NoType', 'size alone brings nobody in');
});

test('a dentist is in the annexes, but a practice of 6 is too small (the original: "essential, fine up to 10 million")', () => {
  assert.equal(says(facts({ types: ['healthcare'], ...small })), 'out nis2Small');
  assert.deepEqual(nis2(facts({ types: ['healthcare'], ...small })).notes, ['nis2Judgment'], 'what the CNCS could still decide is said');
  assert.equal(says(facts({ types: ['healthcare'], people: 70 })), 'in nis2Size');
  assert.equal(says(facts({ types: ['healthcare'], ...small, group: { people: 900 } })), 'in nis2Size', 'the hospital group behind it counts');
});

test('every annex type of medium size is in, and no small one is, except those the law names', () => {
  const anySize = ['dns', 'top-level-domains', 'trust-qualified', 'trust', 'telecom-network', 'telecom-service', 'domain-registration'];
  for (const { id, special } of TYPES) {
    if (special === 'EU only') continue;
    assert.match(says(facts({ types: [id], ...medium })), /^in/, id);
    if (special === 'domain registration') assert.equal(says(facts({ types: [id], ...small })), 'in nis2Domains', 'a rule of its own');
    assert.match(says(facts({ types: [id], ...small })), anySize.includes(id) ? /^in/ : /^out/, id);
  }
});

test('a small company in the annexes is in when an authority says so, or when nobody else has the service', () => {
  const dentist = facts({ types: ['healthcare'], ...small });
  assert.equal(says({ ...dentist, authority: 'important' }), 'in nis2Told');
  assert.equal(says({ ...dentist, authority: 'essential' }), 'in nis2Told');
  assert.equal(says({ ...dentist, onlyProvider: true }), 'in nis2OnlyProvider');
  assert.equal(says(without(dentist, 'authority')), '? authority');
  assert.equal(says(without(dentist, 'onlyProvider')), '? onlyProvider');
  assert.equal(says({ ...without(dentist, 'people', 'turnover', 'balance'), onlyProvider: true }), 'in nis2OnlyProvider', 'the size doesn\'t matter then');
});

test('a critical entity is in whatever it does, and "important" without a type is a contradiction', () => {
  assert.equal(says(facts({ types: [], authority: 'critical' })), 'in nis2Critical');
  assert.equal(says(facts({ types: [], authority: 'important' })), '? nis2ToldNoType');
  assert.equal(says(without(facts({ types: [] }), 'authority')), '? authority', 'so the barber has to be asked too');
});

test('where it has to be depends on the type: established, serving customers, or deciding in Portugal', () => {
  // RJC 4(1)(b) and (c) name these. Everything else goes by where the company is established.
  const byMain = ['cloud', 'data-centre', 'content-delivery', 'dns', 'top-level-domains', 'domain-registration', 'managed-it', 'managed-security', 'marketplace', 'search-engine', 'social-network'];
  assert.deepEqual(TYPES.filter(t => t.where === 'mainInPortugal').map(t => t.id).toSorted(), byMain.toSorted());
  assert.deepEqual(TYPES.filter(t => t.where === 'servesPortugal').map(t => t.id), ['telecom-network', 'telecom-service']);
  const nowhere = { established: false, servesPortugal: false, mainInPortugal: false };
  for (const [id, where] of [['food', 'established'], ['trust', 'established'], ['telecom-service', 'servesPortugal'], ['cloud', 'mainInPortugal'], ['dns', 'mainInPortugal'], ['domain-registration', 'mainInPortugal'], ['marketplace', 'mainInPortugal']] as const) {
    assert.match(says(facts({ types: [id], ...medium, ...nowhere, [where]: true })), /^in/, id);
    assert.equal(says(facts({ types: [id], ...medium, [where]: false })), '? nis2Abroad', id);
  }
  assert.equal(says(facts({ types: [], established: false })), '? nis2Abroad');
});

test('with several types one is enough, and the others can stay open', () => {
  assert.equal(says(facts({ types: ['cloud', 'food'], ...medium, mainInPortugal: false })), 'in nis2Size');
  assert.equal(says(without(facts({ types: ['cloud', 'telecom-service'], people: 30 }), 'mainInPortugal')), 'in nis2AnySize');
  assert.equal(says(without(facts({ types: ['cloud', 'food'], ...medium, mainInPortugal: false }), 'established')), '? established', 'the food part may still bring it in');
  assert.equal(says(facts({ types: ['cloud', 'food'], people: 30, turnover: 12 * M, mainInPortugal: false })), '? balance', 'a missing fact goes before a closed door');
});

test('disagreement: NIS2 lists makers of medicines and critical devices, the Portuguese annexes don\'t', () => {
  for (const id of ['medicine-maker', 'critical-device-maker']) {
    assert.equal(says(facts({ types: [id], ...large })), '? nis2EuOnly');
    assert.equal(says(facts({ types: [id], ...small })), 'out nis2Small', 'out by both texts');
    assert.equal(says(facts({ types: [id, 'chemicals'], ...large })), 'in nis2Size', 'in by its other type');
    assert.deepEqual(nis2(facts({ types: [id, 'chemicals'], ...large })).notes, ['nis2EuOnly'], 'and it\'s told about this one');
  }
});

test('what the tool doesn\'t cover is said, not guessed', () => {
  assert.equal(says(facts({ kind: 'public', types: ['healthcare'], ...large })), '? nis2Public');
  assert.equal(says(facts({ types: ['managed-it'], ...medium, defenceOnly: true })), '? nis2Defence');
  assert.equal(says(facts({ types: ['managed-it'], ...small, defenceOnly: true })), 'out nis2Small', 'out either way');
  for (const id of ['bank', 'trading-venue', 'central-counterparty']) assert.deepEqual(nis2(facts({ types: [id], ...large })).notes, ['nis2Finance'], id);
  assert.deepEqual(nis2(facts({ types: ['food'], ...large })).notes, []);
});

test('the list has no id twice, and a type that isn\'t on it is refused', () => {
  assert.equal(new Set(TYPES.map(t => t.id)).size, TYPES.length);
  assert.throws(() => readFacts({ types: ['barber'] }), /unknown entry: barber/);
  assert.throws(() => readFacts({ types: 'food' }), /has to be a list/);
  assert.throws(() => readFacts({ types: ['food', 'food'] }), /twice/);
});

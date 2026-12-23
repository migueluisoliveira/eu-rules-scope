import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PRODUCTS, SERVICES } from '../src/consumers.ts';
import { eaa, eaaFines } from '../src/eaa.ts';
import { readFacts, type Facts } from '../src/facts.ts';
import { attempt, isUnknown } from '../src/unknown.ts';
import { eaaCombinations } from './combinations.ts';

const M = 1_000_000;
const facts = (more: Facts): Facts => readFacts({ kind: 'company', established: true, group: false, products: [], services: [], ...more });
const micro = { people: 4, turnover: M, balance: M };
const says = (f: Facts) => { const v = attempt(() => eaa(f)); return isUnknown(v) ? `? ${v.missing ?? v.rule}` : `${v.applies ? 'in' : 'out'} ${v.rules.join('+')}`; };
const without = (f: Facts, ...keys: (keyof Facts)[]) => Object.fromEntries(Object.entries(f).filter(([k]) => !keys.includes(k as keyof Facts))) as Facts;

test('every service on the list is in from 10 people on, and out for a micro company', () => {
  for (const { id } of SERVICES) {
    assert.equal(says(facts({ services: [id], people: 10 })), 'in eaaServices', id);
    assert.equal(says(facts({ services: [id], people: 9, turnover: 2 * M })), 'out eaaMicro', id);
  }
});

test('a micro company needs few people and one low amount: 9 people with 3 million in both is in', () => {
  assert.equal(says(facts({ services: ['e-commerce'], people: 9, turnover: 3 * M, balance: 3 * M })), 'in eaaServices');
  assert.equal(says(facts({ services: ['e-commerce'], people: 9, turnover: 3 * M, balance: 2 * M })), 'out eaaMicro');
  assert.equal(says(facts({ services: ['e-commerce'], people: 9, turnover: 3 * M })), '? balance');
});

test('products are in whatever the size: the micro exception is only for services', () => {
  for (const { id } of PRODUCTS) assert.equal(says(facts({ products: [id], ...micro })), 'in eaaProducts', id);
  const both = eaa(facts({ products: ['e-readers'], services: ['e-commerce'], ...micro }));
  assert.ok(both.notes.includes('eaaMicroProducts'), 'and it says that the shop itself is out');
  assert.ok(!eaa(facts({ products: ['e-readers'], services: ['e-commerce'], people: 40 })).notes.includes('eaaMicroProducts'));
});

test('a company with nothing on the lists is out at any size, and isn\'t asked for it', () => {
  assert.equal(says(without(facts({}), 'group')), 'out eaaNothing');
  assert.equal(says(facts({ people: 900 })), 'out eaaNothing');
});

test('the burden exception is a note, never a "doesn\'t apply": it takes a written assessment first', () => {
  assert.ok(eaa(facts({ services: ['e-commerce'], people: 14 })).notes.includes('eaaBurden'));
});

test('disagreement: from when old contracts are left alone is a note with both dates', () => {
  assert.ok(eaa(facts({ services: ['e-commerce'], people: 14 })).notes.includes('eaaOldContracts'));
});

test('only what can change the answer is asked', () => {
  assert.equal(says(without(facts({}), 'services')), '? services');
  assert.equal(says(without(facts(micro), 'services')), 'out eaaMicro', 'a micro company is out with any service');
  assert.equal(says(without(facts({}), 'products')), '? products');
  assert.equal(says(without(facts({ services: ['e-books'], people: 14 }), 'products')), 'in eaaServices');
  assert.equal(says(without(facts({ services: ['e-books'], ...micro }), 'products')), '? products');
  assert.equal(says(without(facts({ products: ['computers'] }), 'services')), 'in eaaProducts');
});

test('the fines, which are only in Portuguese law: a sole trader pays far less', () => {
  assert.deepEqual(eaaFines({ kind: 'company' }).map(f => [f.grade, f.from, f.upTo]), [['very serious', 24_000, 44_891.81], ['serious', 12_000, 24_000]]);
  assert.deepEqual(eaaFines({ kind: 'sole-trader' }).map(f => [f.grade, f.from, f.upTo]), [['very serious', 2_000, 3_740.98], ['serious', 650, 1_500]]);
});

test('public bodies and companies from elsewhere aren\'t covered, and it says so', () => {
  assert.equal(says(facts({ kind: 'public', services: ['e-commerce'], people: 900 })), '? eaaPublic');
  assert.equal(says(facts({ established: false, services: ['e-commerce'], people: 900 })), '? eaaAbroad');
});

test('a fact that\'s asked for matters, and one that isn\'t doesn\'t (every combination)', () => {
  assert.ok(eaaCombinations() > 5000);
});

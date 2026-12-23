import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Facts } from '../src/facts.ts';
import { scope, type Answer } from '../src/scope.ts';

const M = 1_000_000;
const none = { kind: 'company', established: true, group: false, authority: 'none', onlyProvider: false, defenceOnly: false, products: [], services: [] } as const;
const full = (more: Facts): Facts => ({ ...none, products: [], services: [], ...more });
const short = (a: Answer) => a.answer !== 'applies' ? a.answer : `applies${a.class ? `, ${a.class.value}` : ''}, up to ${a.fines[0]?.upTo ?? '?'}`;

test('the six kinds of company that the original all called important or essential', () => {
  const cases: [string, Facts, string, string][] = [
    ['barber', { people: 3, turnover: 0.1 * M, types: [], services: [] }, 'doesn\'t apply', 'doesn\'t apply'],
    ['florist with a web shop', { people: 3, turnover: 0.2 * M, types: [], services: ['e-commerce'] }, 'doesn\'t apply', 'doesn\'t apply'],
    ['restaurant with online orders', { people: 14, turnover: 0.8 * M, types: [], services: ['e-commerce'] }, 'doesn\'t apply', 'applies, up to 44891.81'],
    ['accountant', { people: 8, turnover: 0.4 * M, types: [], services: [] }, 'doesn\'t apply', 'doesn\'t apply'],
    ['dentist', { people: 6, turnover: 0.5 * M, types: ['healthcare'], services: [] }, 'doesn\'t apply', 'doesn\'t apply'],
    ['dental group', { people: 70, turnover: 5 * M, types: ['healthcare'], services: ['e-commerce'] }, 'applies, important, up to 7000000', 'applies, up to 44891.81'],
  ];
  for (const [name, facts, cyber, access] of cases) {
    const s = scope(full(facts));
    assert.deepEqual([short(s.nis2), short(s.accessibility)], [cyber, access], name);
  }
});

test('no fine without "applies", and every reason names an article', () => {
  const open = scope({}), out = scope(full({ types: [] })), applies = scope(full({ types: ['bank'], people: 300, services: ['consumer-banking'] }));
  for (const a of [open.nis2, open.accessibility, out.nis2, out.accessibility]) assert.ok(!('fines' in a));
  assert.ok(applies.nis2.answer === 'applies' && applies.accessibility.answer === 'applies');
  for (const r of [...out.nis2.reasons, ...applies.nis2.reasons, ...applies.nis2.notes, ...applies.accessibility.reasons, ...applies.accessibility.fines.flatMap(f => f.reasons)]) assert.match(r.law, /\d/);
});

test('one year of figures is accepted, but the answer says so. A size that didn\'t matter gets no such note', () => {
  const noted = (f: Facts) => { const a = scope(f).nis2; return a.answer !== 'can\'t say' && a.notes.some(n => n.rule === 'oneYear'); };
  assert.equal(noted(full({ types: ['food'], people: 55 })), true);
  assert.equal(noted(full({ types: ['food'], people: 55, previousYear: { people: 54 } })), false);
  assert.equal(noted(full({ types: ['trust-qualified'], people: 5 })), false);
  assert.equal(noted(full({ types: [], people: 5 })), false);
});

test('whoever is in is told to register, from when the fines count, and that a warning comes first', () => {
  const a = scope(full({ types: ['food'], people: 55 })).nis2;
  assert.ok(a.answer === 'applies');
  for (const rule of ['nis2Register', 'nis2Dates', 'nis2Warning']) assert.ok(a.notes.some(n => n.rule === rule), rule);
});

test('a company in a group is told that the EU text counts the whole group for the fine', () => {
  const noted = (f: Facts) => { const a = scope(f).nis2; return a.answer === 'applies' && a.notes.some(n => n.rule === 'groupTurnover'); };
  assert.equal(noted(full({ types: ['food'], people: 55, group: true })), true);
  assert.equal(noted(full({ types: ['food'], people: 55 })), false);
});

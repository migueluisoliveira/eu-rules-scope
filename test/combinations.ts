import assert from 'node:assert/strict';
import { Wrong, type Facts } from '../src/facts.ts';
import { scope, type Answer } from '../src/scope.ts';

const M = 1_000_000;

// Every combination of a few values, unknown included. Not by hand: this is where a wrong order of questions shows.
const U = undefined;
const VALUES = {
  kind: [U, 'company', 'public'],
  established: [U, true, false],
  people: [U, 5, 60, 300],
  turnover: [U, 1 * M, 12 * M, 60 * M],
  balance: [U, 1 * M, 12 * M, 60 * M],
  group: [U, false, true, { people: 300 }, { people: 5, turnover: 1 * M, balance: 1 * M }],
} as const;
const NIS2_VALUES = {
  ...VALUES,
  types: [U, [], ['healthcare'], ['food'], ['cloud'], ['telecom-service'], ['trust-qualified'], ['domain-registration'], ['medicine-maker'], ['food', 'cloud'], ['trust', 'healthcare'], ['food', 'telecom-service'], ['food', 'domain-registration'], ['medicine-maker', 'chemicals']],
  authority: [U, 'none', 'important', 'essential', 'critical'],
  onlyProvider: [U, true, false],
  defenceOnly: [U, true, false],
  servesPortugal: [U, true, false],
  mainInPortugal: [U, true, false],
} as const;
const EAA_VALUES = { ...VALUES, people: [U, 5, 60], products: [U, [], ['e-readers']], services: [U, [], ['e-commerce']] } as const;

type Values = Record<string, readonly unknown[]>;
const SUBFACTS: Values = { 'group.people': [5, 60, 300], 'group.turnover': [1 * M, 60 * M], 'group.balance': [1 * M, 60 * M] };

/** Every nth combination, worked out from its number, so the ones in between cost nothing. */
function* combinations(values: Values, nth = 1, from = 0): Generator<Record<string, unknown>> {
  const entries = Object.entries(values);
  const total = entries.reduce((n, [, v]) => n * v.length, 1);
  for (let n = from; n < total; n += nth) {
    let rest = n;
    const facts: Record<string, unknown> = {};
    for (const [key, options] of entries) {
      const value = options[rest % options.length];
      rest = Math.floor(rest / options.length);
      if (value !== U) facts[key] = value;
    }
    yield facts;
  }
}

const set = (facts: Record<string, unknown>, key: string, value: unknown) => {
  const [head, sub] = key.split('.') as [string, string?];
  return sub ? { ...facts, [head]: { ...(typeof facts[head] === 'object' ? facts[head] : {}), [sub]: value } } : { ...facts, [head]: value };
};
const known = (values: Values, key: string) => (values[key] ?? SUBFACTS[key])!.filter(v => v !== U);

/** What the user gets to know: the answer, the class, what's still missing, and why it can't say. */
function outcome(a: Answer): string {
  if (a.answer === 'can\'t say' && !a.missing) return a.reasons[0]!.rule;
  const cls = a.answer === 'applies' && a.class ? `${a.class.value} ${('missing' in a.class && a.class.missing) || ''}` : '';
  return `${a.answer} ${('missing' in a && a.missing) || ''} ${cls}`;
}

/** Is there a way to fill in the rest so that two values of this fact give two outcomes? */
function matters(key: string, facts: Record<string, unknown>, values: Values, law: 'nis2' | 'accessibility'): boolean {
  const options = known(values, key).filter(v => !(key === 'group.people' && (v as number) < (facts.people as number)));
  const differs = (rest: Record<string, unknown>) => new Set(options.map(v => {
    try { return outcome(scope(set(Object.entries(rest).reduce((f, [k, x]) => set(f, k, x), facts), key, v) as Facts)[law]); } catch (e) { if (e instanceof Wrong) return U; throw e; }
  }).filter(o => o !== U)).size > 1;
  if (differs({})) return true;
  const inGroup = facts.group ? Object.keys(SUBFACTS).filter(k => (facts.group as Record<string, unknown>)[k.slice(6)] === U) : [];
  const open = Object.fromEntries([...Object.keys(values).filter(k => facts[k] === U), ...inGroup].filter(k => k !== key).map(k => [k, known(values, k)]));
  for (const rest of combinations(open)) if (differs(rest)) return true;
  return false;
}

/** Goes through every nth combination, from the given one on. Returns how many it checked. */
function everyCombination(law: 'nis2' | 'accessibility', values: Values, nth: number, from: number) {
  let seen = 0;
  for (const facts of combinations(values, nth, from)) {
    const people = facts.people as number | undefined, group = facts.group as { people?: number } | undefined;
    if (typeof group === 'object' && group.people! < people!) continue;
    seen++;
    const a = scope(facts as Facts)[law], said = outcome(a);
    const missing = a.answer === 'can\'t say' ? a.missing : a.answer === 'applies' && a.class?.value === 'can\'t say' ? a.class.missing : U;
    if (missing) {
      assert.ok(matters(missing, facts, values, law), `${missing} is asked for, but no value of it ever changes anything: ${JSON.stringify(facts)}`);
      continue;
    }
    if (a.answer === 'can\'t say') continue;
    for (const key of Object.keys(values)) {
      if (facts[key] !== U) continue;
      for (const v of known(values, key)) {
        if (key === 'people' && typeof group === 'object' && group.people! < (v as number)) continue;
        if (key === 'group' && typeof v === 'object' && (v as { people: number }).people < people!) continue;
        const now = scope({ ...facts, [key]: v } as Facts)[law];
        // An authority that contradicts the picked types is a mistake in the facts, not an answer.
        if (now.reasons.some(r => r.rule === 'nis2ToldNoType')) continue;
        assert.equal(outcome(now), said, `${key} wasn't asked for, but ${JSON.stringify(v)} changes the answer: ${JSON.stringify(facts)}`);
      }
    }
  }
  return seen;
}

export const nis2Combinations = (nth: number, from: number) => everyCombination('nis2', NIS2_VALUES, nth, from);
export const eaaCombinations = () => everyCombination('accessibility', EAA_VALUES, 1, 0);

import { typeOf, type AnnexType } from './annexes.ts';
import type { Facts } from './facts.ts';
import type { RuleId } from './rules.ts';
import { atLeast } from './size.ts';
import { attempt, isUnknown, need, Unknown } from './unknown.ts';

export interface TypeVerdict { in: boolean; rule: RuleId }
export interface Verdict { applies: boolean; rules: RuleId[]; notes: RuleId[] }

/** One type: in or out by which rule. Throws Unknown when that's open. */
export function typeVerdict(type: AnnexType, facts: Facts): TypeVerdict {
  if (!need(facts, type.where)) throw new Unknown({ rule: 'nis2Abroad' });
  if (type.special === 'domain registration') return { in: true, rule: 'nis2Domains' };
  if (type.special && type.special !== 'EU only') return { in: true, rule: 'nis2AnySize' };

  const verdict = bySize(facts);
  if (verdict.in && type.special === 'EU only') throw new Unknown({ rule: 'nis2EuOnly' });
  return verdict;
}

function bySize(facts: Facts): TypeVerdict {
  const medium = attempt(() => atLeast('medium', facts));
  if (medium === true) return { in: true, rule: 'nis2Size' };
  // These two count whatever the size, so an open size doesn't matter any more.
  if (facts.authority === 'essential' || facts.authority === 'important') return { in: true, rule: 'nis2Told' };
  if (facts.onlyProvider) return { in: true, rule: 'nis2OnlyProvider' };
  if (medium instanceof Unknown) throw medium;
  need(facts, 'authority');
  need(facts, 'onlyProvider');
  return { in: false, rule: 'nis2Small' };
}

function byTypes(facts: Facts): Verdict {
  const types = need(facts, 'types').map(id => typeOf(id)!);
  if (!types.length) {
    if (!need(facts, 'established')) throw new Unknown({ rule: 'nis2Abroad' });
    if (need(facts, 'authority') !== 'none') throw new Unknown({ rule: 'nis2ToldNoType' });
    return { applies: false, rules: ['nis2NoType'], notes: [] };
  }
  const verdicts: (TypeVerdict | Unknown)[] = types.map(type => attempt(() => typeVerdict(type, facts)));
  const inside = verdicts.filter((v): v is TypeVerdict => !isUnknown(v) && v.in);
  if (inside.length) return { applies: true, rules: [...new Set(inside.map(v => v.rule))], notes: types.some(t => t.finance) ? ['nis2Finance'] : [] };
  // A missing fact goes first: it may still bring a type in.
  const open = verdicts.filter(isUnknown);
  if (open.length) throw open.find(v => v.missing) ?? open[0]!;
  return { applies: false, rules: ['nis2Small'], notes: ['nis2Judgment'] };
}

export function nis2(facts: Facts): Verdict {
  if (need(facts, 'kind') === 'public') throw new Unknown({ rule: 'nis2Public' });
  const verdict: Verdict = facts.authority === 'critical' ? { applies: true, rules: ['nis2Critical'], notes: [] } : byTypes(facts);
  if (verdict.applies && need(facts, 'defenceOnly')) throw new Unknown({ rule: 'nis2Defence' });
  return verdict;
}

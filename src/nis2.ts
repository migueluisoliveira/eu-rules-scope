import { typeOf, type AnnexType } from './annexes.ts';
import type { Facts } from './facts.ts';
import type { RuleId } from './rules.ts';
import { atLeast } from './size.ts';
import { attempt, isUnknown, need, Unknown } from './unknown.ts';

const PLACES = ['established', 'servesPortugal', 'mainInPortugal'] as const;

export interface TypeVerdict { in: boolean; rule: RuleId }
export interface Verdict { applies: boolean; rules: RuleId[]; notes: RuleId[] }

/** One type, taking for granted that it's under Portuguese law. Throws Unknown when it's open. */
export function typeVerdict(type: AnnexType, facts: Facts): TypeVerdict {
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
  if (PLACES.every(place => facts[place] === false)) throw new Unknown({ rule: 'nis2Abroad' });
  const types = need(facts, 'types').map(id => typeOf(id)!);
  if (!types.length) {
    if (!need(facts, 'established')) throw new Unknown({ rule: 'nis2Abroad' });
    if (need(facts, 'authority') !== 'none') throw new Unknown({ rule: 'nis2ToldNoType' });
    return { applies: false, rules: ['nis2NoType'], notes: [] };
  }
  const found = types.map(type => ({ where: type.where, here: facts[type.where], result: attempt(() => typeVerdict(type, facts)) }));
  const surely = found.filter(f => f.here).map(f => f.result);
  const inside = surely.filter((r): r is TypeVerdict => !isUnknown(r) && r.in);
  if (inside.length) return { applies: true, rules: [...new Set(inside.map(v => v.rule))], notes: [...(types.some(t => t.finance) ? ['nis2Finance' as const] : []), ...(types.some(t => t.special === 'EU only') ? ['nis2EuOnly' as const] : [])] };

  // From here on, nothing that's surely in Portugal is in. If something there is open, or something is under other law, "doesn't apply" is off the table.
  const abroad = found.some(f => f.here === false) ? new Unknown({ rule: 'nis2Abroad' }) : undefined;
  const closed = surely.find(isUnknown) ?? abroad;
  const placeless = found.filter(f => f.here === undefined);
  const place = placeless.find(({ result }) => isUnknown(result) ? result.missing : result.in) ?? (closed ? undefined : placeless[0]);
  if (place) throw new Unknown({ missing: place.where });
  if (closed) throw closed;
  return { applies: false, rules: ['nis2Small'], notes: ['nis2Judgment'] };
}

export function nis2(facts: Facts): Verdict {
  if (need(facts, 'kind') === 'public') throw new Unknown({ rule: 'nis2Public' });
  const verdict: Verdict = facts.authority === 'critical' ? { applies: true, rules: ['nis2Critical'], notes: [] } : byTypes(facts);
  if (verdict.applies && need(facts, 'defenceOnly')) throw new Unknown({ rule: 'nis2Defence' });
  return verdict;
}

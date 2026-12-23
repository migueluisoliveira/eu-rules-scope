import { typeOf, type AnnexType } from './annexes.ts';
import type { Facts } from './facts.ts';
import { typeVerdict, type TypeVerdict } from './nis2.ts';
import type { RuleId } from './rules.ts';
import { atLeast } from './size.ts';
import { attempt, isUnknown, need, Unknown } from './unknown.ts';

export interface Class { value: 'essential' | 'important'; rule: RuleId }

/** The class of a company that NIS2 applies to. Throws Unknown when that's open. */
export function nis2Class(facts: Facts): Class {
  if (facts.authority === 'critical') return { value: 'essential', rule: 'classCritical' };
  const types = need(facts, 'types').map(id => typeOf(id)!).filter(type => facts[type.where] !== false);
  const found = types.map(type => ({ where: type.where, here: facts[type.where], result: attempt(() => classIfHere(type, facts)) }));
  const surely = found.filter(f => f.here && f.result).map(f => f.result!);
  const essential = surely.find(c => !isUnknown(c) && c.value === 'essential');
  if (essential) return essential as Class;

  const open = [...surely, ...found.filter(f => !f.here).map(f => f.result)].filter(isUnknown).filter(u => u.missing);
  // Where a type is only has to be known when it would change the class.
  const undecided = surely.some(c => isUnknown(c) && !c.missing);
  for (const { where, here, result } of found) {
    if (here || !result) continue;
    if (isUnknown(result) ? !result.missing && !undecided : result.value === 'essential') open.push(new Unknown({ missing: where }));
  }
  if (open.length) throw open[0]!;
  const gap = surely.find(isUnknown);
  if (gap) throw gap;
  return surely[0] as Class;
}

function classIfHere(type: AnnexType, facts: Facts): Class | undefined {
  const verdict = attempt(() => typeVerdict(type, facts));
  if (isUnknown(verdict)) {
    if (verdict.missing) throw verdict;
    return undefined;
  }
  return verdict.in ? classOf(type, verdict, facts) : undefined;
}

function classOf(type: AnnexType, verdict: TypeVerdict, facts: Facts): Class {
  if (type.special === 'any size, essential') return { value: 'essential', rule: 'classAnySize' };
  if (type.special === 'domain registration') {
    need(facts, 'authority');
    throw new Unknown({ rule: 'classDomains' });
  }
  const big = attempt(() => type.special === 'telecom' ? atLeast('medium', facts) : type.annex === 'I' && atLeast('large', facts));
  if (big === true) return { value: 'essential', rule: type.special === 'telecom' ? 'classTelecom' : 'classLarge' };
  // Once an authority has said "essential", an open size doesn't matter any more.
  if (isUnknown(big) && facts.authority !== 'essential') throw big;
  const authority = need(facts, 'authority');
  if (authority !== 'none') return { value: authority as Class['value'], rule: 'classTold' };
  if (verdict.rule === 'nis2OnlyProvider' && !atLeast('medium', facts)) throw new Unknown({ rule: 'classJudgment' });
  return { value: 'important', rule: 'classRest' };
}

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
  const classes: (Class | Unknown)[] = [];
  for (const type of need(facts, 'types').map(id => typeOf(id)!)) {
    const verdict = attempt(() => typeVerdict(type, facts));
    // A type that's out, or under other law, says nothing about the class. One that's still open does.
    if (isUnknown(verdict) ? verdict.missing : verdict.in) classes.push(isUnknown(verdict) ? verdict : attempt(() => classOf(type, verdict, facts)));
  }
  const essential = classes.find(c => !isUnknown(c) && c.value === 'essential');
  if (essential) return essential as Class;
  const open = classes.filter(isUnknown);
  if (open.length) throw open.find(c => c.missing) ?? open[0]!;
  return classes[0] as Class;
}

function classOf(type: AnnexType, verdict: TypeVerdict, facts: Facts): Class {
  if (type.special === 'any size, essential') return { value: 'essential', rule: 'classAnySize' };
  if (type.special === 'domain registration') {
    need(facts, 'authority');
    throw new Unknown({ rule: 'classDomains' });
  }
  if (type.special === 'telecom' ? atLeast('medium', facts) : isLarge(type, facts)) return { value: 'essential', rule: type.special === 'telecom' ? 'classTelecom' : 'classLarge' };
  const authority = need(facts, 'authority');
  if (authority !== 'none') return { value: authority as Class['value'], rule: 'classTold' };
  if (verdict.rule === 'nis2OnlyProvider' && !atLeast('medium', facts)) throw new Unknown({ rule: 'classJudgment' });
  return { value: 'important', rule: 'classRest' };
}

/** Above medium only counts in Annex I, and not any more once an authority has said "essential". */
function isLarge(type: AnnexType, facts: Facts): boolean {
  return type.annex === 'I' && facts.authority !== 'essential' && atLeast('large', facts);
}

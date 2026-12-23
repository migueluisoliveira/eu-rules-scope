import { typeOf, type AnnexType } from './annexes.ts';
import { withFact, type Fact, type Facts } from './facts.ts';
import { typeVerdict, type TypeVerdict } from './nis2.ts';
import type { RuleId } from './rules.ts';
import { atLeast } from './size.ts';
import { attempt, isUnknown, need, Unknown } from './unknown.ts';

export interface Class { value: 'essential' | 'important'; rule: RuleId }

/** The class of a company that NIS2 applies to. Throws Unknown when that's open. */
export function nis2Class(facts: Facts): Class {
  const outcomes = possible(facts);
  if (outcomes.size > 1) throw new Unknown({ missing: whatMatters(facts) });
  const [only] = outcomes.values();
  if (isUnknown(only)) throw only;
  return only!;
}

/** Enough values to land on both sides of every line that matters here. */
const TRY: Partial<Record<Fact, readonly unknown[]>> = { authority: ['none', 'important', 'essential', 'critical'] };
const FIGURES: Record<string, readonly number[]> = { people: [0, 50, 250], turnover: [0, 10_000_001, 50_000_001], balance: [0, 10_000_001, 43_000_001] };

function fillIn(facts: Facts, fact: Fact): Facts[] {
  const figure = FIGURES[fact.split('.').at(-1)!];
  return (TRY[fact] ?? figure ?? [true, false]).map(value => withFact(facts, fact, value));
}

/** Every class it could turn out to be, whatever the missing facts are. */
function possible(facts: Facts): Map<string, Class | Unknown> {
  const now = attempt(() => strictest(facts));
  if (!isUnknown(now)) return new Map([[now.value, now]]);
  if (!now.missing) return new Map([['can\'t say', now]]);
  return new Map(fillIn(facts, now.missing).flatMap(f => [...possible(f)]).toReversed());
}

/** The first missing fact that makes a difference. One that doesn't is filled in with anything, to get to the next. */
function whatMatters(facts: Facts): Fact {
  const { missing } = attempt(() => strictest(facts)) as Unknown;
  const filled = fillIn(facts, missing!);
  const outcomes = new Set(filled.map(f => [...possible(f).keys()].toSorted().join()));
  return outcomes.size > 1 ? missing! : whatMatters(filled[0]!);
}

function strictest(facts: Facts): Class {
  if (facts.authority === 'critical') return { value: 'essential', rule: 'classCritical' };
  const classes = need(facts, 'types').map(id => typeOf(id)!).map(type => attempt(() => {
    // A type under other law, or that's out, says nothing about the class.
    if (!need(facts, type.where)) return undefined;
    const verdict = typeVerdict(type, facts);
    return verdict.in ? classOf(type, verdict, facts) : undefined;
  })).filter(c => c !== undefined);
  const settled = classes.filter((c): c is Class => !isUnknown(c));
  const essential = settled.find(c => c.value === 'essential');
  if (essential) return essential;
  const open = classes.filter(isUnknown).filter(u => u.rule !== 'nis2EuOnly');
  // The gap for domain names is there whatever else is missing, so it's the safer reason to give.
  if (open.length) throw open.find(u => u.missing) ?? open.find(u => u.rule === 'classDomains') ?? open[0]!;
  return settled[0]!;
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

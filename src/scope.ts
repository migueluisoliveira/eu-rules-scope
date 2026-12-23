import { eaa, eaaFines } from './eaa.ts';
import { readFacts, type Fact, type Facts } from './facts.ts';
import { nis2Fines, type Fine } from './fines.ts';
import { nis2Class } from './nis2-class.ts';
import { nis2, type Verdict } from './nis2.ts';
import { RULES, type Rule, type RuleId } from './rules.ts';
import { attempt, isUnknown, type Unknown } from './unknown.ts';

export interface Reason { rule: RuleId; text: string; law: string; eu?: string }
export interface Open { answer: 'can\'t say'; missing?: Fact; reasons: Reason[] }
export interface Applies {
  answer: 'applies';
  reasons: Reason[];
  /** NIS2 only. */
  class?: { value: 'essential' | 'important'; reasons: Reason[] } | { value: 'can\'t say'; missing?: Fact; reasons: Reason[] };
  /** The highest first. Always a maximum, never a prediction. */
  fines: (Omit<Fine, 'rule'> & { reasons: Reason[] })[];
  notes: Reason[];
}
export interface DoesntApply { answer: 'doesn\'t apply'; reasons: Reason[]; notes: Reason[] }
export type Answer = Applies | DoesntApply | Open;
export interface Scope { nis2: Answer; accessibility: Answer }

const reason = (rule: RuleId): Reason => { const { text, law, eu }: Rule = RULES[rule]; return { rule, text, law, ...(eu && { eu }) }; };
const open = (u: Unknown): Open => ({ answer: 'can\'t say', ...(u.missing && { missing: u.missing }), reasons: u.rule ? [reason(u.rule)] : [] });
const withReasons = (fines: Fine[]) => fines.map(({ rule, ...fine }) => ({ ...fine, reasons: [reason(rule)] }));

/** Rules that were settled by the size, so one year or two makes a difference. */
const BY_SIZE: RuleId[] = ['nis2Size', 'nis2Small', 'eaaServices', 'eaaMicro', 'eaaMicroProducts', 'classLarge', 'classTelecom', 'classRest'];

function answer(verdict: Verdict | Unknown, more: () => Omit<Applies, 'answer' | 'reasons'>, facts: Facts): Answer {
  if (isUnknown(verdict)) return open(verdict);
  const reasons = verdict.rules.map(reason);
  const rest = verdict.applies ? more() : undefined;
  const used = [...verdict.rules, ...verdict.notes, ...(rest?.class?.reasons.map(r => r.rule) ?? [])];
  const notes = [...verdict.notes, ...(!facts.previousYear && used.some(r => BY_SIZE.includes(r)) ? ['oneYear' as const] : [])].map(reason);
  return rest ? { answer: 'applies', reasons, ...rest, notes: [...notes, ...rest.notes] } : { answer: 'doesn\'t apply', reasons, notes };
}

/** Both answers for one company. Throws Wrong when the facts can't be right. */
export function scope(input: Facts): Scope {
  const facts = readFacts(input);
  return {
    nis2: answer(attempt(() => nis2(facts)), () => {
      const found = attempt(() => nis2Class(facts));
      const { answer: value, ...rest } = isUnknown(found) ? open(found) : { answer: found.value, reasons: [reason(found.rule)] };
      const group = facts.group && facts.kind === 'company';
      return {
        class: { value, ...rest } as NonNullable<Applies['class']>,
        fines: withReasons(nis2Fines(facts, isUnknown(found) ? undefined : found.value)),
        notes: ['nis2Register', 'nis2Dates', 'nis2Warning', ...(group ? ['groupTurnover'] : [])].map(r => reason(r as RuleId)),
      };
    }, facts),
    accessibility: answer(attempt(() => eaa(facts)), () => ({ fines: withReasons(eaaFines(facts)), notes: [] }), facts),
  };
}

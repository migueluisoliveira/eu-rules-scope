import type { Fact, Facts } from './facts.ts';
import type { RuleId } from './rules.ts';

/** There's no answer: a fact is missing, or the rule leaves the question to somebody else. */
export class Unknown extends Error {
  readonly missing: Fact | undefined;
  readonly rule: RuleId | undefined;
  constructor(why: { missing: Fact } | { rule: RuleId }) {
    super('unknown');
    this.missing = 'missing' in why ? why.missing : undefined;
    this.rule = 'rule' in why ? why.rule : undefined;
  }
}

/** The fact, or Unknown. So a fact is only asked for when a rule really gets to it. */
export function need<K extends Fact & keyof Facts>(facts: Facts, key: K): NonNullable<Facts[K]> {
  const value = facts[key];
  if (value === undefined) throw new Unknown({ missing: key });
  return value as NonNullable<Facts[K]>;
}

export function attempt<T>(f: () => T): T | Unknown {
  try { return f(); } catch (e) { if (e instanceof Unknown) return e; throw e; }
}

export const isUnknown = (value: unknown): value is Unknown => value instanceof Unknown;

import type { Facts } from './facts.ts';
import type { Class } from './nis2-class.ts';
import type { RuleId } from './rules.ts';

/** From and up to, in euros. With a share: that much of the yearly turnover instead, if it's more. */
export interface Fine { grade: 'very serious' | 'serious' | 'minor'; from: number; upTo: number; share?: number; rule: RuleId }

const NIS2: Record<Class['value'] | 'sole-trader', Fine[]> = {
  essential: [
    { grade: 'very serious', from: 2_000, upTo: 10_000_000, share: 0.02, rule: 'fineVerySerious' },
    { grade: 'serious', from: 1_250, upTo: 5_000_000, share: 0.01, rule: 'fineSerious' },
    { grade: 'minor', from: 875, upTo: 45_000, rule: 'fineMinor' },
  ],
  important: [
    { grade: 'very serious', from: 1_250, upTo: 7_000_000, share: 0.014, rule: 'fineVerySerious' },
    { grade: 'serious', from: 875, upTo: 3_500_000, share: 0.007, rule: 'fineSerious' },
    { grade: 'minor', from: 875, upTo: 45_000, rule: 'fineMinor' },
  ],
  'sole-trader': [
    { grade: 'very serious', from: 350, upTo: 200_000, rule: 'fineVerySerious' },
    { grade: 'serious', from: 250, upTo: 125_000, rule: 'fineSerious' },
    { grade: 'minor', from: 250, upTo: 3_750, rule: 'fineMinor' },
  ],
};

/** With the turnover known, the higher of the two maximums is worked out. It's the company's own turnover, not the group's (RJC 61(2)). */
export function nis2Fines(facts: Facts, value: Class['value'] | undefined): Fine[] {
  const row = facts.kind === 'sole-trader' ? 'sole-trader' : value;
  if (!row) return [];
  return NIS2[row].map(fine => {
    if (fine.share === undefined || facts.turnover === undefined) return fine;
    const { share, ...rest } = fine;
    return { ...rest, upTo: Math.max(fine.upTo, Math.round(facts.turnover * share * 100) / 100) };
  });
}

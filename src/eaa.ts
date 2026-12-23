import type { Facts } from './facts.ts';
import type { Fine } from './fines.ts';
import type { Verdict } from './nis2.ts';
import { atLeast } from './size.ts';
import { attempt, isUnknown, need, Unknown } from './unknown.ts';

export function eaa(facts: Facts): Verdict {
  if (need(facts, 'kind') === 'public') throw new Unknown({ rule: 'eaaPublic' });
  if (!need(facts, 'established')) throw new Unknown({ rule: 'eaaAbroad' });
  const always = ['eaaBurden', 'eaaOldContracts', 'eaaContent'] as const;

  // A product is enough, whatever the size. So the services don't matter for the answer any more.
  if (facts.products?.length) {
    const micro = facts.services?.length ? attempt(() => !atLeast('small', facts)) : false;
    return { applies: true, rules: ['eaaProducts'], notes: [...(micro ? ['eaaMicroProducts' as const] : []), ...always] };
  }
  const micro = attempt(() => !atLeast('small', facts));
  if (facts.services?.length && micro === false) return { applies: true, rules: ['eaaServices'], notes: [...always] };
  need(facts, 'products');
  // For a micro company it doesn't matter which services it offers.
  if (micro === true && !facts.services) return { applies: false, rules: ['eaaMicro'], notes: [] };
  if (!need(facts, 'services').length) return { applies: false, rules: ['eaaNothing'], notes: [] };
  if (isUnknown(micro)) throw micro;
  return { applies: false, rules: ['eaaMicro'], notes: [] };
}

export function eaaFines(facts: Facts): Fine[] {
  return facts.kind === 'sole-trader'
    ? [{ grade: 'very serious', from: 2_000, upTo: 3_740.98, rule: 'eaaFineVerySerious' }, { grade: 'serious', from: 650, upTo: 1_500, rule: 'eaaFineSerious' }]
    : [{ grade: 'very serious', from: 24_000, upTo: 44_891.81, rule: 'eaaFineVerySerious' }, { grade: 'serious', from: 12_000, upTo: 24_000, rule: 'eaaFineSerious' }];
}

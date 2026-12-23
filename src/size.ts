import type { Fact, Facts, Figures } from './facts.ts';
import { Unknown } from './unknown.ts';

/** Where each size begins: this many people, or more than both amounts. Recommendation 2003/361/EC, Annex 2; RJC Annex III 2. */
const FROM = {
  small: { people: 10, turnover: 2_000_000, balance: 2_000_000 },
  medium: { people: 50, turnover: 10_000_000, balance: 10_000_000 },
  large: { people: 250, turnover: 50_000_000, balance: 43_000_000 },
};
export type Size = keyof typeof FROM;

type Over = boolean | { missing: Fact };

/** Is this one figure past its limit? People "fewer than", money "not exceeding". */
function over(key: keyof Figures, value: number | undefined, size: Size, name: Fact): Over {
  if (value === undefined) return { missing: name };
  return key === 'people' ? value >= FROM[size].people : value > FROM[size][key];
}

function reached(read: (key: keyof Figures) => Over): boolean {
  const people = read('people'), turnover = read('turnover'), balance = read('balance');
  if (people === true || (turnover === true && balance === true)) return true;
  if (people === false && (turnover === false || balance === false)) return false;
  for (const figure of [people, turnover, balance]) if (typeof figure === 'object') throw new Unknown(figure);
  throw new Error('unreachable');
}

/** Is the company at least this big? Throws Unknown when the figures don't settle it. */
export function atLeast(size: Size, facts: Facts): boolean {
  const { group, previousYear } = facts;
  const now = reached(key => {
    const own = over(key, facts[key], size, key);
    if (group === false) return own;
    // The group counts in full (Annex 6(2)). Its headcount can't be lower than the company's own.
    // Its turnover can: consolidated accounts leave out sales inside the group.
    if (key === 'people' && own === true) return true;
    if (group === undefined) return typeof own === 'object' ? own : { missing: 'group' };
    return over(key, group === true ? undefined : group[key], size, `group.${key}`);
  });
  if (previousYear && reached(key => over(key, previousYear[key], size, `previousYear.${key}`)) !== now) throw new Unknown({ rule: 'twoYears' });
  return now;
}

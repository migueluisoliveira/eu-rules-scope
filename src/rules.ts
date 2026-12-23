/** Where a quote can be looked up. test/quotes.test.ts does that for every one of them. */
export type Source = 'NIS2' | 'EAA' | 'SIZE' | 'RJC' | 'DL82' | 'RGCO';

export interface Rule {
  /** What it says, in plain words. */
  text: string;
  /** The Portuguese article, or the EU one where Portugal has none. */
  law: string;
  eu?: string;
  quotes: [Source, string][];
}

export const RULES = {
  oneYear: {
    text: 'Counted from one year. A line crossed in one year only changes nothing, it takes two in a row',
    law: 'Recommendation 2003/361/EC, Annex 4(2)',
    quotes: [['SIZE', 'unless those ceilings are exceeded over two consecutive accounting periods']],
  },
  twoYears: {
    text: 'The two years are on different sides of a size line. The status from before still counts, and that takes older accounts',
    law: 'Recommendation 2003/361/EC, Annex 4(2)',
    quotes: [['SIZE', 'this will not result in the loss or acquisition of the status of medium-sized, small or microenterprise']],
  },
} satisfies Record<string, Rule>;

export type RuleId = keyof typeof RULES;

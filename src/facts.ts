import { typeOf } from './annexes.ts';
import { PRODUCTS, SERVICES } from './consumers.ts';

export interface Figures {
  /** Full-time years. Owners who work there count, apprentices don't. */
  people?: number;
  /** Euros a year, without VAT. */
  turnover?: number;
  /** Balance sheet total in euros. */
  balance?: number;
}

/** Everything the tool can know about a company. What's left out is unknown, never "no". */
export interface Facts extends Figures {
  kind?: 'company' | 'sole-trader' | 'public';
  /** Established in Portugal. */
  established?: boolean;
  /** false: on its own. true: part of a group, figures unknown. Otherwise the figures of the whole group, this company included. */
  group?: boolean | Figures;
  /** The year before, counted the same way: with the group, if there is one. */
  previousYear?: Figures;
  /** Ids from the list in annexes.ts. An empty list means none of them. */
  types?: string[];
  /** What the CNCS or another Portuguese authority has told the company it is. */
  authority?: 'none' | 'essential' | 'important' | 'critical';
  /** The only one in the country with a service that critical activities depend on. */
  onlyProvider?: boolean;
  /** Works only for defence, police or intelligence bodies. */
  defenceOnly?: boolean;
  /** Offers its networks or communications services in Portugal. */
  servesPortugal?: boolean;
  /** Decides on its cybersecurity mainly in Portugal. */
  mainInPortugal?: boolean;
  /** For consumers, made, imported or sold. Ids from consumers.ts, empty for none. */
  products?: string[];
  /** For consumers. Ids from consumers.ts, empty for none. */
  services?: string[];
}

export type Fact = Exclude<keyof Facts, 'previousYear'> | `group.${keyof Figures}` | `previousYear.${keyof Figures}`;

/** The facts are wrong, not just incomplete. */
export class Wrong extends Error {}

type Check = (value: unknown) => string | undefined;

const amount: Check = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? undefined : 'has to be a number from 0 on';
const yesNo: Check = v => typeof v === 'boolean' ? undefined : 'has to be true or false';
const oneOf = (...values: string[]): Check => v => values.includes(v as string) ? undefined : `has to be one of: ${values.join(', ')}`;
const figures: Check = v => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return 'has to hold people, turnover and balance';
  for (const [key, value] of Object.entries(v)) {
    if (!['people', 'turnover', 'balance'].includes(key)) return `has an unknown field: ${key}`;
    const wrong = amount(value);
    if (wrong) return `is wrong: ${key} ${wrong}`;
  }
};

const listOf = (known: (id: string) => unknown): Check => v => {
  if (!Array.isArray(v)) return 'has to be a list, empty for none';
  const strange = v.find(id => typeof id !== 'string' || !known(id));
  if (strange !== undefined) return `has an unknown entry: ${strange}`;
  if (new Set(v).size < v.length) return 'has an entry twice';
};

const FIELDS: Record<keyof Facts, Check> = {
  kind: oneOf('company', 'sole-trader', 'public'),
  established: yesNo,
  people: amount,
  turnover: amount,
  balance: amount,
  group: v => typeof v === 'boolean' ? undefined : figures(v),
  previousYear: figures,
  types: listOf(typeOf),
  authority: oneOf('none', 'essential', 'important', 'critical'),
  onlyProvider: yesNo,
  defenceOnly: yesNo,
  servesPortugal: yesNo,
  mainInPortugal: yesNo,
  products: listOf(id => PRODUCTS.some(p => p.id === id)),
  services: listOf(id => SERVICES.some(s => s.id === id)),
};

/** Checks facts from outside. A field it doesn't know is an error: a typo would otherwise look like a missing fact. */
export function readFacts(input: unknown): Facts {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) throw new Wrong('the facts have to be one object');
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(FIELDS, key)) throw new Wrong(`unknown field: ${key}`);
    const wrong = FIELDS[key as keyof Facts](value);
    if (wrong) throw new Wrong(`${key} ${wrong}${value === null ? '. Leave it out if you don\'t know it' : ''}`);
  }
  const facts = input as Facts;
  if (typeof facts.group === 'object' && facts.group.people! < facts.people!) throw new Wrong('the group can\'t have fewer people than the company itself');
  return facts;
}

/** The facts with one more. A figure of a group or a year before goes inside it. */
export function withFact(facts: Facts, fact: Fact, value: unknown): Facts {
  const [key, figure] = fact.split('.') as [keyof Facts, string?];
  if (!figure) return { ...facts, [key]: value };
  const old = facts[key];
  return { ...facts, [key]: { ...(typeof old === 'object' ? old : {}), [figure]: value } };
}

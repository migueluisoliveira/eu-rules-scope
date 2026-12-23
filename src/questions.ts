import { TYPES } from './annexes.ts';
import { PRODUCTS, SERVICES } from './consumers.ts';
import type { Fact } from './facts.ts';

export interface Question { text: string; options: 'yes or no' | 'number' | { id: string; label: string }[]; several?: true }

const people = 'How many people work there, in full-time years? Owners who work there count, apprentices don\'t';
const turnover = 'What\'s the turnover in a year, in euros without VAT?';
const balance = 'What\'s the balance sheet total, in euros?';
const group = 'For the whole group, this company included (companies owned from 25% to 50% count with that share)';
const before = 'For the year before';

export const QUESTIONS: Record<Fact, Question> = {
  kind: { text: 'What is it?', options: [{ id: 'company', label: 'a company' }, { id: 'sole-trader', label: 'a sole trader' }, { id: 'public', label: 'a public body, or higher education' }] },
  established: { text: 'Is it established in Portugal?', options: 'yes or no' },
  servesPortugal: { text: 'Does it offer its network or communications service in Portugal?', options: 'yes or no' },
  mainInPortugal: { text: 'Are the decisions about its cybersecurity mainly made in Portugal?', options: 'yes or no' },
  types: { text: 'Which of these does it do?', options: TYPES, several: true },
  people: { text: people, options: 'number' },
  turnover: { text: turnover, options: 'number' },
  balance: { text: balance, options: 'number' },
  group: { text: 'Is it part of a group? That\'s when it owns 25% or more of another company, or another company owns 25% or more of it', options: 'yes or no' },
  'group.people': { text: `${group}: ${people}`, options: 'number' },
  'group.turnover': { text: `${group}: ${turnover}`, options: 'number' },
  'group.balance': { text: `${group}: ${balance}`, options: 'number' },
  'previousYear.people': { text: `${before}: ${people}`, options: 'number' },
  'previousYear.turnover': { text: `${before}: ${turnover}`, options: 'number' },
  'previousYear.balance': { text: `${before}: ${balance}`, options: 'number' },
  authority: {
    text: 'Has the CNCS or another Portuguese authority told it that it\'s essential, important or critical?',
    options: [{ id: 'none', label: 'no' }, { id: 'essential', label: 'yes, an essential entity' }, { id: 'important', label: 'yes, an important entity' }, { id: 'critical', label: 'yes, a critical entity' }],
  },
  onlyProvider: { text: 'Is it the only one in the country with a service that society or the economy can\'t do without?', options: 'yes or no' },
  defenceOnly: { text: 'Does it work only for defence, police or intelligence bodies?', options: 'yes or no' },
  products: { text: 'Which of these does it make, import or sell to consumers?', options: PRODUCTS, several: true },
  services: { text: 'Which of these does it offer to consumers?', options: SERVICES, several: true },
};

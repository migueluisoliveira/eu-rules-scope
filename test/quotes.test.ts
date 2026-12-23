import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TYPES } from '../src/annexes.ts';
import { PRODUCTS, SERVICES } from '../src/consumers.ts';
import { RULES, type Rule, type Source } from '../src/rules.ts';

/** Where the law is silent there's nothing to quote. */
const NOTHING_TO_QUOTE = ['eaaAbroad'];

const quotes: { of: string; source: Source; quote: string }[] = [
  ...Object.entries(RULES as Record<string, Rule>).flatMap(([of, r]) => r.quotes.map(([source, quote]) => ({ of, source, quote }))),
  ...TYPES.map(t => ({ of: t.id, source: t.special === 'EU only' ? 'NIS2' as const : 'RJC' as const, quote: t.quote })),
  ...[...PRODUCTS, ...SERVICES].map(c => ({ of: c.id, source: 'DL82' as const, quote: c.quote })),
];

test('every rule quotes the law', () => {
  assert.deepEqual(Object.entries(RULES as Record<string, Rule>).filter(([, r]) => !r.quotes.length).map(([id]) => id), NOTHING_TO_QUOTE);
});

const there = existsSync('texts');
if (!there && process.env.TEXTS === 'required') throw new Error('texts/ is missing. Run: npm run texts');

test('every quote is in the official text, word for word', { skip: there ? false : 'texts/ is missing. Run "npm run texts" first' }, () => {
  const flat = (s: string) => s.replace(/\s+/g, ' ').trim();
  const texts = new Map<Source, string>();
  const text = (source: Source) => texts.get(source) ?? texts.set(source, flat(readFileSync(`texts/${source}.txt`, 'utf8'))).get(source)!;
  assert.deepEqual(quotes.filter(q => !text(q.source).includes(flat(q.quote))), []);
});

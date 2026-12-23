#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';
import { TYPES } from './annexes.ts';
import { PRODUCTS, SERVICES } from './consumers.ts';
import { readFacts, Wrong, type Fact, type Facts } from './facts.ts';
import { QUESTIONS, type Question } from './questions.ts';
import { scope, type Answer, type Applies, type Reason, type Scope } from './scope.ts';

const HELP = `eu-rules-scope check <company.json>   do NIS2 and the Accessibility Act apply to this company?
eu-rules-scope ask                    the same, but it asks for the facts it needs
eu-rules-scope types                  everything that can stand in types, products and services

  --json   the whole answer as JSON (check and ask)

For companies in Portugal. Not legal advice.
Exit code: 0 there's an answer for both, 2 at least one is "can't say", 1 the input is wrong.`;

const euros = (n: number) => `${n.toLocaleString('en-US')} euros`;
const lawOf = (r: Reason) => [r.law, r.eu].filter(Boolean).join(' = ');

function fineOf(a: Applies): string {
  const [highest] = a.fines;
  if (!highest) return '';
  const share = highest.share === undefined ? '' : `, or ${Number((highest.share * 100).toFixed(1))}% of the yearly turnover if that's more`;
  return `, fine up to ${euros(highest.upTo)}${share}`;
}

function print(name: string, a: Answer) {
  const line = (r: Reason, start = '') => console.log(`  ${start}${r.text} (${lawOf(r)})`);
  const missing = (fact?: Fact) => { if (fact) console.log(`  Missing: ${fact}. ${QUESTIONS[fact].text}`); };
  if (a.answer !== 'applies') console.log(`${name}: ${a.answer}`);
  else console.log(`${name}: applies${a.class ? `, ${a.class.value === 'can\'t say' ? 'class: can\'t say' : a.class.value}` : ''}${fineOf(a)}`);
  a.reasons.forEach(r => line(r));
  if (a.answer === 'can\'t say') return missing(a.missing);
  if (a.answer === 'applies' && a.class) {
    a.class.reasons.forEach(r => line(r));
    if ('missing' in a.class) missing(a.class.missing);
  }
  a.notes.forEach(r => line(r, 'Note: '));
}

function finish(s: Scope, json: boolean): number {
  if (json) console.log(JSON.stringify(s, null, 2));
  else {
    print('NIS2', s.nis2);
    console.log();
    print('Accessibility Act', s.accessibility);
  }
  return s.nis2.answer === 'can\'t say' || s.accessibility.answer === 'can\'t say' ? 2 : 0;
}

/** Every fact that's still open, in the order they should be asked. */
function missingIn(s: Scope): Fact[] {
  const inClass = s.nis2.answer === 'applies' && s.nis2.class && 'missing' in s.nis2.class ? s.nis2.class.missing : undefined;
  return [s.nis2, s.accessibility].map(a => 'missing' in a ? a.missing : undefined).concat(inClass).filter(f => f !== undefined);
}

/** The typed answer as a value. undefined: not understood. */
function parse(q: Question, typed: string): unknown {
  if (q.options === 'yes or no') return /^y(es)?$/i.test(typed) ? true : /^no?$/i.test(typed) ? false : undefined;
  if (q.options === 'number') return /^\d+(\.\d+)?$/.test(typed) ? Number(typed) : undefined;
  if (q.several && typed.toLowerCase() === 'none') return [];
  const picked = [...new Set(typed.split(/[\s,]+/))].map(n => /^\d+$/.test(n) ? (q.options as { id: string }[])[Number(n) - 1]?.id : undefined);
  if (picked.includes(undefined)) return undefined;
  return q.several ? picked : picked.length === 1 ? picked[0] : undefined;
}

const HOW = (q: Question) => q.options === 'yes or no' ? 'yes or no' : q.options === 'number' ? 'a number, without commas' : q.several ? 'numbers with commas in between, or none' : 'a number';

function withFact(facts: Facts, fact: Fact, value: unknown): Facts {
  const [key, figure] = fact.split('.') as [keyof Facts, string?];
  if (!figure) return { ...facts, [key]: value };
  const old = facts[key];
  return { ...facts, [key]: { ...(typeof old === 'object' ? old : {}), [figure]: value } };
}

async function ask(): Promise<Scope> {
  // In --json only the answer goes to stdout.
  const say = (s: string) => process.stderr.write(s);
  const lines = createInterface({ input: process.stdin })[Symbol.asyncIterator]();
  let facts: Facts = {};
  const skipped = new Set<Fact>();
  for (;;) {
    const result = scope(facts);
    const fact = missingIn(result).find(f => !skipped.has(f));
    if (!fact) return result;
    const q = QUESTIONS[fact];
    say(`\n${q.text}\n`);
    if (Array.isArray(q.options)) q.options.forEach((o, i) => say(`  ${i + 1}. ${o.label}\n`));
    say(`(${HOW(q)}. Enter if you don't know) > `);
    const { value: typed, done } = await lines.next();
    if (done) return result;
    if (!typed.trim()) { skipped.add(fact); continue; }
    const value = parse(q, typed.trim());
    if (value === undefined) { say(`That has to be ${HOW(q)}.\n`); continue; }
    try { facts = readFacts(withFact(facts, fact, value)); } catch (e) { if (!(e instanceof Wrong)) throw e; say(`${e.message}\n`); }
  }
}

function types() {
  for (const [name, list] of [['types (NIS2)', TYPES.map(t => ({ ...t, law: t.rjc }))], ['products (Accessibility Act)', PRODUCTS], ['services (Accessibility Act)', SERVICES]] as const) {
    console.log(`${name}:`);
    for (const { id, label, law } of list) console.log(`  ${id.padEnd(26)}${label} (${law})`);
  }
}

function readCompany(file: string): Facts {
  let text: string;
  try { text = readFileSync(file, 'utf8'); } catch { throw new Wrong(`${file} can't be read`); }
  try { return readFacts(JSON.parse(text)); } catch (e) { throw e instanceof SyntaxError ? new Wrong(`${file} isn't JSON: ${e.message}`) : e; }
}

async function main(args: string[]): Promise<number> {
  let parsed;
  try { parsed = parseArgs({ args, allowPositionals: true, options: { json: { type: 'boolean' }, help: { type: 'boolean' } } }); } catch (e) { throw new Wrong((e as Error).message); }
  const { values: { json = false, help }, positionals: [command, file, ...more] } = parsed;
  if (help) { console.log(HELP); return 0; }
  if (more.length || (command === 'check') !== (file !== undefined)) throw new Wrong(HELP);
  if (command === 'check') return finish(scope(readCompany(file!)), json);
  if (command === 'ask') return finish(await ask(), json);
  if (command === 'types') { types(); return 0; }
  throw new Wrong(HELP);
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (e) {
  if (!(e instanceof Wrong)) throw e;
  console.error(e.message);
  process.exitCode = 1;
}

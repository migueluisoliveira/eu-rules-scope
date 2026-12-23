import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { TYPES } from '../src/annexes.ts';
import { PRODUCTS, SERVICES } from '../src/consumers.ts';
import { QUESTIONS } from '../src/questions.ts';

const folder = mkdtempSync(join(tmpdir(), 'scope-'));
after(() => rmSync(folder, { recursive: true }));
const file = (content: string) => { const path = join(folder, `${Math.random()}.json`); writeFileSync(path, content); return path; };

function run(args: string[], input = ''): Promise<{ code: number | null; out: string; err: string }> {
  return new Promise(resolve => {
    const child = spawn(process.execPath, ['src/cli.ts', ...args]);
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    child.on('close', code => resolve({ code, out, err }));
    child.stdin.end(input);
  });
}

const EXAMPLES: Record<string, [string, string, number]> = {
  barber: ['doesn\'t apply', 'doesn\'t apply', 0],
  dentist: ['doesn\'t apply', 'doesn\'t apply', 0],
  'dental-group': ['applies, important, fine up to 7,000,000 euros', 'applies, fine up to 44,891.81 euros', 0],
  restaurant: ['doesn\'t apply', 'applies, fine up to 44,891.81 euros', 0],
  'online-shop-4': ['doesn\'t apply', 'doesn\'t apply', 0],
  'online-shop-12': ['doesn\'t apply', 'applies, fine up to 44,891.81 euros', 0],
  'food-wholesaler': ['applies, important, fine up to 7,000,000 euros', 'doesn\'t apply', 0],
  'software-host': ['can\'t say', 'doesn\'t apply', 2],
  'trust-service': ['applies, essential, fine up to 10,000,000 euros', 'doesn\'t apply', 0],
  'medicine-maker': ['can\'t say', 'doesn\'t apply', 2],
  'hospital-group': ['applies, essential, fine up to 10,000,000 euros', 'doesn\'t apply', 0],
};

test('the invented companies get these answers, and the exit code says if one is open', async () => {
  assert.deepEqual(readdirSync('examples').toSorted(), Object.keys(EXAMPLES).map(n => `${n}.json`).toSorted());
  await Promise.all(Object.entries(EXAMPLES).map(async ([name, [cyber, access, code]]) => {
    const r = await run(['check', `examples/${name}.json`]);
    assert.deepEqual([r.out.match(/^NIS2: (.*)$/m)?.[1], r.out.match(/^Accessibility Act: (.*)$/m)?.[1], r.code], [cyber, access, code], name);
  }));
});

test('a missing fact is named with its question, in the text and in the JSON', async () => {
  const [text, json] = await Promise.all([run(['check', 'examples/software-host.json']), run(['check', 'examples/software-host.json', '--json'])]);
  assert.match(text.out, /Missing: balance\. What's the balance sheet total/);
  assert.equal(JSON.parse(json.out).nis2.missing, 'balance');
  assert.equal(json.code, 2);
});

test('without the turnover the fine names the share, and a class that\'s open is said', async () => {
  const [share, open] = await Promise.all([
    run(['check', file(JSON.stringify({ kind: 'company', established: true, types: ['food'], people: 55, group: false, authority: 'none', defenceOnly: false }))]),
    run(['check', file(JSON.stringify({ kind: 'company', established: true, types: ['food'], people: 55, group: false, defenceOnly: false }))]),
  ]);
  assert.match(share.out, /fine up to 7,000,000 euros, or 1\.4% of the yearly turnover if that's more/);
  assert.match(open.out, /^NIS2: applies, class: can't say$/m);
  assert.match(open.out, /Missing: authority/);
});

test('wrong input ends with 1 and a reason, never with an answer', async () => {
  const cases: [string[], RegExp][] = [
    [['check', file('{"people": -3}')], /people has to be a number from 0 on/],
    [['check', file('{"peeple": 3}')], /unknown field: peeple/],
    [['check', file('{people: 3}')], /isn't JSON/],
    [['check', 'nowhere.json'], /can't be read/],
    [['check'], /eu-rules-scope check/],
    [['guess'], /eu-rules-scope check/],
    [['types', 'extra'], /eu-rules-scope check/],
    [['check', 'examples/barber.json', '--yes'], /--yes/],
  ];
  await Promise.all(cases.map(async ([args, why]) => {
    const r = await run(args);
    assert.equal(r.code, 1, args.join(' '));
    assert.equal(r.out, '', args.join(' '));
    assert.match(r.err, why);
  }));
});

const number = (id: string) => String(TYPES.findIndex(t => t.id === id) + 1);

test('ask: a barber gets the few questions that matter, and nothing about money', async () => {
  // sole trader, no type, in Portugal, no authority, no products, no services
  const r = await run(['ask'], '2\nnone\ny\n1\nnone\nnone\n');
  assert.equal(r.code, 0);
  assert.equal(r.err.match(/\) > /g)?.length, 6);
  assert.doesNotMatch(r.err, /turnover|How many people/);
  assert.match(r.out, /NIS2: doesn't apply/);
});

test('ask: the figures of a group are asked one by one', async () => {
  const r = await run(['ask', '--json'], `1\n${number('healthcare')}\ny\n6\ny\n20\n60000000\n50000000\nn\nnone\nnone\n`);
  assert.equal(r.err.match(/For the whole group/g)?.length, 3);
  const s = JSON.parse(r.out);
  assert.equal(s.nis2.answer, 'applies');
  assert.equal(s.nis2.class.value, 'essential');
});

test('ask: what isn\'t understood or can\'t be right is asked again, Enter leaves it open, and the end of input ends it', async () => {
  const again = await run(['ask'], '7\ncompany\n1\n99\nnone\nmaybe\ny\n1\nnone\nnone\n');
  assert.equal(again.err.match(/That has to be/g)?.length, 4);
  assert.match(again.err, /  1\. a company\n  2\. a sole trader/);
  assert.equal(again.code, 0);
  const skipped = await run(['ask'], '1\nnone\ny\n\nnone\nnone\n');
  assert.match(skipped.out, /NIS2: can't say\n  Missing: authority/);
  assert.match(skipped.out, /Accessibility Act: doesn't apply/, 'one open answer doesn\'t stop the other');
  assert.equal(skipped.code, 2);
  const cut = await run(['ask'], '1\n');
  assert.equal(cut.code, 2);
});

test('types lists every id that the facts accept', async () => {
  const r = await run(['types']);
  for (const { id } of [...TYPES, ...PRODUCTS, ...SERVICES]) assert.match(r.out, new RegExp(`^  ${id} `, 'm'));
  for (const { text } of Object.values(QUESTIONS)) assert.ok(text);
});

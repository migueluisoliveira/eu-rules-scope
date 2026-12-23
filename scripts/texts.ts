/** Fetches the official law texts into texts/, so that test/quotes.test.ts can look up every quote. Needs pdftotext (poppler). */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Source } from '../src/rules.ts';

const eu = (celex: string) => `http://publications.europa.eu/resource/celex/${celex}`;

/** The hashes are of the files as read on 23 December 2026. Another hash means: read it again before trusting the rules. */
const TEXTS: Record<Source, { url: string; accept?: string; sha256: string }> = {
  NIS2: { url: eu('32022L2555'), accept: 'application/xhtml+xml', sha256: '6ee66d5c419d9a056fb98d94083cacf9b818803bd6b416435718e0d4919cb589' },
  EAA: { url: eu('32019L0882'), accept: 'application/xhtml+xml', sha256: 'f1047e0732b744f5e7bd0e01c69d1db54a461de693ab375aa5b39a0c212fa50d' },
  SIZE: { url: eu('32003H0361'), accept: 'text/html', sha256: '2b3b17217525fe69d2f5bc93eac53509d63f9f35f058366a7e28a8178880fd73' },
  RJC: { url: 'https://files.diariodarepublica.pt/1s/2025/12/23400/0000400068.pdf', sha256: '9f6e95c33144fd70cbe1cac5377d374ba0fc7df8d06e51b07e123a11171b1108' },
  DL82: { url: 'https://files.dre.pt/1s/2022/12/23400/0010900132.pdf', sha256: '8c7a7c094e4b5b2d7c9c15597d07ebf60350f6e2cd6bd29cac23a476ec0ed4c0' },
  RGCO: { url: 'https://files.diariodarepublica.pt/1s/2001/12/290a00/82888297.pdf', sha256: '9482e0cc7c986ee7173dca3b6f7fc147894d78c3ec903530ea38570a4239ae3f' },
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ' };

function plain(html: string): string {
  return html.replace(/<(script|style)\b.*?<\/\1>/gis, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[\da-f]+|\w+);/gi, (all, e: string) => e[0] === '#' ? String.fromCodePoint(Number(e[1] === 'x' ? `0${e.slice(1)}` : e.slice(1))) : ENTITIES[e] ?? all);
}

mkdirSync('texts', { recursive: true });
const changed: string[] = [];
await Promise.all(Object.entries(TEXTS).map(async ([name, { url, accept, sha256 }]) => {
  const answer = await fetch(url, { headers: accept ? { accept, 'accept-language': 'eng' } : {}, signal: AbortSignal.timeout(60_000) });
  if (!answer.ok) throw new Error(`${name}: ${url} answered ${answer.status}`);
  const bytes = Buffer.from(await answer.arrayBuffer());
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) changed.push(name);
  writeFileSync(`texts/${name}.txt`, accept ? plain(bytes.toString('utf8')) : execFileSync('pdftotext', ['-', '-'], { input: bytes, maxBuffer: 1e8 }));
}));
console.log(`${Object.keys(TEXTS).length} texts in texts/`);
if (changed.length) {
  console.error(`Not the file that was read on 23 December 2026: ${changed.join(', ')}. Read it again before trusting the rules.`);
  process.exitCode = 1;
}

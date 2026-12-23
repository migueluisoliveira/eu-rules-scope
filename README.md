# eu-rules-scope

Do NIS2 (cybersecurity) and the European Accessibility Act apply to a company in Portugal? Facts go in, and for each law one of three answers comes out: **applies**, **doesn't apply**, or **can't say**. Every reason names its article.

**This is not legal advice.** I'm not a lawyer. I read the official texts on 23 December 2026, and I may have misread them.

It started with a compliance scan I built to learn. It chose the NIS2 class from a category word alone, so a barber was an "important entity, fine up to 7 million euros", and a dentist an "essential" one, up to 10 million. It never asked how many people work there, and it had no way to say "doesn't apply". By the law a barber isn't on the list at all, and a dental practice with 6 people is too small. This is a rewrite in plain code, without a model. **The companies in the examples are invented.**

## Examples

```
$ eu-rules-scope check examples/dentist.json
NIS2: doesn't apply
  A type in the annexes, but smaller than a medium-sized company (RJC 3(1)(a), Annex III 2(2) = NIS2 2(1))
  Note: A small company is still in if a failure could seriously hit public safety, security or health, or if it matters to the whole country or region. That's for the CNCS to judge (RJC 3(2)(c) to (e), 8(3) = NIS2 2(2)(c) to (e))
  Note: Counted from one year. A line crossed in one year only changes nothing, it takes two in a row (Recommendation 2003/361/EC, Annex 4(2))

Accessibility Act: doesn't apply
  No product or service on the list (DL 82/2022 2(1), 2(3) = EAA 2(1), 2(2))
```

A software host with 30 people and a turnover of 12 million. Whether that's small or medium-sized depends on one more number:

```
$ eu-rules-scope check examples/software-host.json
NIS2: can't say
  Missing: balance. What's the balance sheet total, in euros?

Accessibility Act: doesn't apply
  No product or service on the list (DL 82/2022 2(1), 2(3) = EAA 2(1), 2(2))
```

| Invented company | NIS2 | Accessibility Act |
|---|---|---|
| Barber, 3 people | doesn't apply | doesn't apply |
| Dentist, 6 people | doesn't apply | doesn't apply |
| Dental group with online booking, 70 people | applies, important | applies |
| Restaurant with online orders, 14 people | doesn't apply | applies |
| Online shop, 4 people | doesn't apply | doesn't apply |
| The same shop with 12 people | doesn't apply | applies |
| Food wholesaler, 55 people | applies, important | doesn't apply |
| Qualified trust service, 5 people | applies, essential | doesn't apply |
| Hospital in a group of 900 people | applies, essential | doesn't apply |
| Maker of medicines, 300 people | can't say: the texts disagree | doesn't apply |

## How it works

```mermaid
flowchart LR
    F[facts] --> T{on the law's list?}
    T -- no --> N[doesn't apply]
    T -- yes --> S{big enough, or in at any size?}
    S -- no --> N
    S -- yes --> A[applies] --> C[class] --> M[highest fine]
    T -. open .-> Q[can't say: the missing fact, or who has to decide]
    S -. open .-> Q
```

- **Only facts that matter are asked for.** 60 people are enough to be medium-sized, so nobody asks for the turnover ([ADR 001](docs/adr/001-three-answers.md)).
- **The sector comes from the law's own list**, not from a word like "health" ([ADR 002](docs/adr/002-the-laws-own-list.md)).
- **Every rule has its article and a quote**, and a test looks the quote up in the official text ([ADR 003](docs/adr/003-rules-with-their-quotes.md)).
- **What needs judgment stays a question** ([ADR 004](docs/adr/004-judgment-stays-a-question.md)).
- **No fine without "applies"**, and it's always a maximum ([ADR 005](docs/adr/005-class-and-fine-are-separate.md)).

## Where the texts don't agree

| | EU | Portugal | Here |
|---|---|---|---|
| Makers of medicines, and of critical medical devices | on the list | not on it | can't say |
| Turnover that counts for the NIS2 fine | the whole group's | the company's own | Portugal, with a note |
| Domain name registration | in scope | in scope, but without a class | applies, class: can't say |
| Service contracts that are left alone | signed before 28 June 2025 | signed before 7 December 2022 | a note with both |

NIS2 itself may change: a proposal from 2026 (2026/0012(COD)) would add a class between medium and large. On 23 December 2026 the Parliament's page still said "Awaiting committee decision".

## Use

```
git clone https://github.com/migueluisoliveira/eu-rules-scope && cd eu-rules-scope
npm ci
node src/cli.ts ask
node src/cli.ts check examples/restaurant.json
```

- `ask` asks one question at a time, and only those still needed. Enter means "I don't know".
- `check` reads the facts from a file. What's left out is unknown, never "no". A typo is an error.
- `types` lists everything that can stand in `types`, `products` and `services`.
- `--json` gives the whole answer. In code: `scope(facts)` from `src/scope.ts`.
- Exit code: 0 there's an answer for both, 2 at least one is "can't say", 1 the input is wrong.

Node ≥ 22.18 runs the TypeScript directly, so there's no build step and no runtime package.

## Limits

- **Portugal only**, and not public bodies or higher education.
- It says whether a law applies, not what to do then, and not whether a website is accessible ([site-audit-cli](https://github.com/migueluisoliveira/site-audit-cli) checks some of that).
- On 23 December 2026 the Diário da República listed no later change to DL 125/2025, and only one correction to DL 82/2022 (Declaração de Retificação 5/2023), which changes neither scope nor fines.
- The dates from which the security measures count are my reading of the law.
- One year of figures is accepted, though the law wants two. The answer says so.
- How to add up a group with partner companies is left to the user. The question only names the rule.

## Tests

```
npm test        # 63 tests, no internet
npm run texts   # fetches the official texts for the quotes test, needs pdftotext
```

- **Every size limit** just under, on and just over it, and every "or" between turnover and balance sheet.
- **Combinations of facts**, unknown ones included: what's asked for has to matter, and what isn't asked for must not. The suite takes every 97th of 16 million. I ran all of them once.
- **Every quote** is looked up in the official text, word for word.

To check that the tests guard real behaviour, I took rules and lines out, one at a time. In the first round 26 of 157 went unnoticed. Now it's 1 of 161, a line that only passes on unexpected errors.

The combinations found what I hadn't seen: a micro company was asked which services it offers, though for a micro company no service counts.

## How this was built

I built the original, and this repo is a clean-room rewrite: no code, texts or data were copied. I used Claude Code as a pair programmer.

## License

MIT

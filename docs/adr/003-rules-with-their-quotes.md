# 003. Every rule stands next to its article and a quote

**Status:** accepted

## Context
A rule in code looks right forever, also when the article number is wrong or the law has changed.

## Decision
Each rule has the Portuguese article, the EU article where there is one, and a short quote. `npm run texts` fetches the official texts and compares them with the hashes of the files I read. A test then looks up every quote, word for word.

The repo holds only the quotes and the hashes, not the texts.

## Consequences
Without the texts that one test is skipped, and it says so. In CI it's a job of its own that fails if they're missing.

The test shows that the words are there. It can't show that I understood them. And it notices a changed file, but not a new law that changes an old one.

# 004. What needs judgment stays a question

**Status:** accepted

## Context
Some rules can't be computed. A small company is in NIS2 if a failure would seriously hit public safety. An accessibility requirement falls away if it's too heavy a burden. And in a few places the Portuguese and the EU text don't agree.

## Decision
The code doesn't decide these. The tool asks what an authority has already said, or names the open question together with who can answer it. Where the texts disagree, it says so and names both.

The burden exception never turns "applies" into "doesn't apply", because it takes a written assessment first. It's shown as a note.

## Consequences
A maker of medicines with 300 people gets "can't say". That's less than the user hoped for, and it's the truth: NIS2 lists this type, the Portuguese annexes don't.

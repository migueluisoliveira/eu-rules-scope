# 001. Three answers, never a guess

**Status:** accepted

## Context
The original had an answer for every company, and it was always "important" or "essential". It never asked how many people work there. A wrong "applies" costs money and sleep, a wrong "doesn't apply" can cost a fine.

## Decision
There's "applies", "doesn't apply" and "can't say". "Can't say" names the missing fact, or the question that a lawyer or the authority has to answer.

A missing fact is only asked for if it can change the answer. If everything it could be leads to the same answer, that answer is given. So a company with 60 people isn't asked for its turnover to know that it's at least medium-sized.

## Consequences
The order of the questions is hard to get right by hand. A test goes through combinations of facts and checks both directions: what's asked for must matter, and what isn't asked for must not. It found needless questions I hadn't seen.

A barber still gets one odd question: whether an authority has called the business critical. The law allows it for any company, so leaving it out would be a guess.

# 002. The sector comes from the law's own list, not from a word

**Status:** accepted

## Context
The original took a category like "dentist" or "florist" and looked for words in it. "Services" was enough to be important. The annexes of the law don't work like that: they name types of company, often with a condition. Food is in, but only wholesale and industrial production, not a restaurant.

## Decision
The user picks from the annexes, or "none of these". The conditions are in the text of each choice. No category names, no search, no model.

## Consequences
Somebody has to read a list of about 60 lines. That's the price for an answer that can be traced to a line in the law. An unknown name is an error.

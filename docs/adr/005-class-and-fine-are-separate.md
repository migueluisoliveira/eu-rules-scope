# 005. Class and fine come after "applies"

**Status:** accepted

## Context
The original started with the fine: "up to 7 million" for a barber. The amount depends on the class, and the class only exists if the law applies at all.

## Decision
First the answer, then the class, then the fine. Each can stay open without hiding the one before: "applies, class: can't say" is a possible answer. Without "applies" there's no fine in the output, not even as an example.

It's always called a maximum. With the turnover known, the higher of the two limits is worked out. Portuguese law counts the turnover of the company itself, NIS2 that of the whole group. The tool follows Portuguese law and says so to companies in a group.

## Consequences
An open class doesn't change the exit code, because the question "does it apply?" has an answer.

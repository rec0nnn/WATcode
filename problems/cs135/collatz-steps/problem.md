---
title: Collatz steps
difficulty: easy
language: bsl
topics: [generative-recursion]
points: 15
order: 1
---

Start from a positive integer `n`. If `n` is even, halve it; if it is odd, replace it with
`3n + 1`. Repeat until you reach 1.

Write `collatz-steps`, which consumes a positive integer and produces the number of steps it
takes to reach 1. Starting at 1 takes no steps at all.

For example, starting at 6 gives 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, which is 8 steps.

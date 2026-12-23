---
title: Climbing stairs
difficulty: medium
language: bsl
topics: [natural-numbers]
points: 30
order: 4
---

You climb a staircase taking either one step or two steps at a time. Write `ways`, which
consumes the number of steps `n` and produces how many different sequences of moves reach the
top.

```racket
(ways 3)   ; => 3: 1+1+1, 1+2, 2+1
```

Think about your _first_ move: after it, how many steps are left, and how many ways are there
to climb those? With no steps left there is exactly one way: do nothing. Tests use `n <= 20`.

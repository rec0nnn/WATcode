---
title: Count the divisors
difficulty: easy
language: bsl
topics: [natural-numbers]
points: 15
order: 2
---

Write `count-divisors`, which consumes a positive integer `n` and produces how many numbers
from 1 to `n` divide it evenly.

```racket
(count-divisors 12)   ; => 6, since 1, 2, 3, 4, 6 and 12 all divide 12
```

The recursion isn't on `n` itself: write a helper that counts the divisors of `n` from some
candidate `d` up to `n`, and recurse on `d`.

---
title: Second largest
difficulty: medium
language: bsl+
topics: [lists]
points: 35
order: 5
---

Write `second-largest`, which consumes a list of numbers and produces the second-largest
_distinct_ value in it: the largest number that is smaller than the maximum. Repeats of the
maximum don't count. If there is no such number (the list is empty, or every number in it is
the same), produce `false`.

```racket
(second-largest (list 4 9 2 9 7))   ; => 7, not 9
```

Find the maximum first, then write a helper that produces the largest number below a bound,
or `false` when nothing is below it.

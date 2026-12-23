---
title: Best single trade
difficulty: hard
language: bsl+
topics: [recursion-patterns]
points: 60
order: 2
---

Write `best-gain`, which consumes a list of a share's prices, one per day in order, and produces
the most you could make by buying one share on some day and selling it on a _later_ day: the
largest value of (selling price minus buying price). If no such trade makes money (the price
never rises, or there are fewer than two days), produce `0`.

```racket
(best-gain (list 9 4 6 2 5 3))   ; => 3, buying at 2 and selling at 5
```

Go through the list once. Carry two accumulators: the lowest price seen so far, and the best
gain found so far. At each day, ask what selling today would make.

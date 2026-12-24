---
title: Dot product
difficulty: easy
language: bsl+
topics: [recursion-patterns]
points: 15
order: 4
---

An order lists the quantities of each item in one list and their unit prices, in the same
order, in another; its total is the dot product of the two.

Write `dot`, which consumes two lists of numbers of the same length and produces the first
element of one times the first of the other, plus the second times the second, and so on. Two
empty lists produce `0`. The numbers may be negative or fractions.

```racket
(dot (list 1 2 3) (list 4 -5 6))   ; => 12, since 4 - 10 + 18 = 12
```

Recurse on both lists at once: they run out at the same time.

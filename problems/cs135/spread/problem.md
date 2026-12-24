---
title: Spread of a list
difficulty: easy
language: isl
topics: [local, lists]
points: 15
order: 2
---

Write `spread`, which consumes a non-empty list of numbers and produces the difference
between its largest and smallest elements.

```racket
(spread (list 4 9 1 7))   ; => 8
```

Use `local` to name the largest and the smallest, then subtract. `(foldr max (first lst) lst)`
is one way to find the largest.

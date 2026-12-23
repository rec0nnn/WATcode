---
title: Apply n times
difficulty: easy
language: isl
topics: [functional-abstraction, natural-numbers]
points: 15
order: 1
---

Functions are values: they can be passed to other functions.

Write `apply-n`, which consumes a function `f`, a natural number `n` and a value `x`, and
produces the result of applying `f` to `x` a total of `n` times. Applying it zero times
produces `x` unchanged.

```racket
(apply-n add1 3 10)          ; => 13
(apply-n sqr 2 3)            ; => (sqr (sqr 3)) = 81
```

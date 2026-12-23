---
title: Build a pipeline
difficulty: medium
language: isl+
topics: [functional-abstraction]
points: 30
order: 6
---

Write `pipeline`, which consumes a list of one-argument functions and produces a single
function that applies them **from left to right**: the first function in the list runs first.
An empty pipeline leaves its input unchanged.

```racket
((pipeline (list add1 sqr)) 3) ; => (sqr (add1 3)) = 16
((pipeline (list sqr add1)) 3) ; => (add1 (sqr 3)) = 10
```

`lambda` lets you produce the new function without naming it.

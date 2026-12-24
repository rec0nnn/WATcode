---
title: Sum of odd squares
difficulty: easy
language: isl
topics: [functional-abstraction]
points: 10
order: 3
---

Write `sum-odd-squares`, which consumes a list of integers and produces the sum of the
squares of its odd elements.

```racket
(sum-odd-squares (list 1 2 3 4))   ; => 10, which is 1 + 9
```

Solve it without writing any recursion yourself: it's a `filter`, then a `map`, then a `foldr`.

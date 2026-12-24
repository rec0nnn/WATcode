---
title: Above average
difficulty: medium
language: isl
topics: [local, lists]
points: 30
order: 4
---

Write `above-average`, which consumes a list of numbers and produces the elements that are
strictly greater than the list's average, in their original order. The empty list produces
`empty`.

```racket
(above-average (list 1 5 3 7))   ; => (list 5 7), since the average is 4
```

Compute the average once with `local`. To use `filter`, you need a predicate that knows the
average: define it inside the same `local`, where it can see the average.

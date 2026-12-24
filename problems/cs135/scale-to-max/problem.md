---
title: Scale to the maximum
difficulty: medium
language: isl
topics: [local, lists]
points: 25
order: 1
---

Write `scale-to-max`, which consumes a list of positive numbers and divides every number by
the largest one, so the largest becomes 1. An empty list stays empty.

```racket
(scale-to-max (list 1 2 4)) ; => (list 0.25 0.5 1)
```

Use `local` to find the largest number **once**, rather than once for every element.

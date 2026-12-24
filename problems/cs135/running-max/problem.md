---
title: Best so far
difficulty: medium
language: bsl+
topics: [lists, recursion-patterns]
points: 30
order: 4
---

Write `best-so-far`, which consumes a list of numbers and produces a list of the same length
in which each element is the largest number seen _up to and including_ that position.

```racket
(best-so-far (list 3 1 4 1 5))   ; => (list 3 3 4 4 5)
```

Plain structural recursion on the list doesn't remember what came earlier. Write a helper that
also takes the best number seen so far, and pass the updated best along as you recurse.

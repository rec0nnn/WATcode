---
title: Reverse with an accumulator
difficulty: easy
language: bsl+
topics: [recursion-patterns]
points: 10
order: 3
---

Write `rev`, which consumes a list and produces a list of the same elements in the opposite
order. Do it in one pass over the list, without the built-in `reverse` and without `append`.
Only the top level is reversed: an element that is itself a list stays as it is.

```racket
(rev (list 1 2 3))   ; => (list 3 2 1)
```

Give a helper an extra argument that holds the elements seen so far, the most recent first.

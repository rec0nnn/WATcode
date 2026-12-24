---
title: Merge two sorted lists
difficulty: medium
language: bsl+
topics: [recursion-patterns, lists]
points: 30
order: 1
---

Write `merge`, which consumes two lists of numbers, each in non-decreasing order, and produces
one list in non-decreasing order containing every number from both (duplicates included).

```racket
(merge (list 1 4 9) (list 2 3 10))   ; => (list 1 2 3 4 9 10)
```

Don't append and sort: compare the two first elements, take the smaller, and recurse. This is
a recursion on _two_ lists at once, so think about every combination of empty and non-empty.

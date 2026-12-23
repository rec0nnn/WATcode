---
title: Squash repeats
difficulty: medium
language: bsl+
topics: [lists]
points: 25
order: 3
---

Write `squash`, which consumes a list of numbers and produces the list with every run of equal
_neighbouring_ numbers replaced by a single copy. Numbers that repeat but aren't next to each
other stay.

```racket
(squash (list 1 1 2 2 2 1))   ; => (list 1 2 1)
```

To decide whether to keep the first number, compare it with the second.

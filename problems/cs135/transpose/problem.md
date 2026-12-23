---
title: Transpose a grid
difficulty: medium
language: bsl+
topics: [nested-lists]
points: 35
order: 1
---

A grid is a list of rows, each a list of numbers. Every row has the same length, at least 1.

Write `transpose`, which consumes a grid and produces its columns as a list of rows: the first
row of the result is the first item of every row, the second is the second item of every row,
and so on. The transpose of the empty grid is `empty`.

```racket
(transpose (list (list 1 2 3)
                 (list 4 5 6)))
;; => (list (list 1 4) (list 2 5) (list 3 6))
```

Write two helpers: one that produces the first item of every row, and one that produces every
row without its first item. Then recurse until the rows run out.

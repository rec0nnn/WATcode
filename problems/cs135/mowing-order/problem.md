---
title: Mowing order
difficulty: hard
language: bsl+
topics: [nested-lists]
points: 65
order: 4
---

A field is split into numbered plots, given as a list of rows of plot numbers. Every row has
the same length, at least 1. The field may have no rows at all.

A robot mower starts on the top-left plot facing right. It mows the plot it is on, then drives
straight ahead; whenever the next plot ahead is off the field or already mowed, it first turns
right (clockwise). It stops once every plot is mowed.

Write `mow-order`, which consumes a field and produces the plot numbers in the order the mower
mows them. An empty field produces `empty`.

```racket
(mow-order (list (list 1  2  3  4)
                 (list 5  6  7  8)
                 (list 9 10 11 12)))
;; => (list 1 2 3 4 8 12 11 10 9 5 6 7)
```

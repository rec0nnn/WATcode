---
title: Matrix multiply
difficulty: hard
language: bsl+
topics: [nested-lists]
points: 55
order: 2
---

A matrix is a non-empty list of rows, each a non-empty list of numbers, and every row has the
same length. A matrix with `m` rows of `n` numbers is an `m` by `n` matrix.

Write `matrix-product`, which consumes two matrices `a` and `b` and produces their product. The
product exists only when the number of columns of `a` equals the number of rows of `b`; if `a`
is `m` by `n` and `b` is `n` by `p`, the product is `m` by `p`, and its entry in row `i`,
column `j` is the sum of row `i` of `a` times column `j` of `b`, item by item. If the sizes
don't fit, produce `false`.

```racket
(matrix-product (list (list 1 2 3))
                (list (list 4) (list 5) (list 6)))
;; => (list (list 32)), since 1*4 + 2*5 + 3*6 = 32
```

---
title: Insert into a BST
difficulty: medium
language: isl
topics: [binary-trees, structures]
points: 30
order: 2
---

A binary search tree of numbers:

```racket
(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.
```

Write `insert`, which consumes a number `k` and a BST and produces a BST that also contains
`k`, keeping the ordering rule. The new key always becomes a leaf: walk down left or right
from the root until you reach an empty spot. If `k` is already in the tree, produce the tree
unchanged.

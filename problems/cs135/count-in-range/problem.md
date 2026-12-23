---
title: Count keys in a range
difficulty: medium
language: isl
topics: [binary-trees]
points: 35
order: 3
---

A binary search tree of numbers is built from nodes:

```racket
(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.
```

Write `count-in-range`, which consumes two numbers `lo` and `hi` and a BST, and produces how
many keys `k` in the tree satisfy `lo <= k <= hi`.

Use the ordering: when a node's key is below `lo`, nothing in its left subtree can be in range,
so there is no need to look there (and similarly above `hi`).

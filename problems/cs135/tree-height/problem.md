---
title: Tree height
difficulty: easy
language: isl
topics: [binary-trees]
points: 15
order: 1
---

A binary tree of numbers is built from nodes:

```racket
(define-struct node (key left right))
;; A BT (binary tree) is one of:
;; * empty
;; * (make-node Num BT BT)
```

Write `height`, which consumes a binary tree and produces the number of nodes on its longest
path from the root down to an empty subtree. The empty tree has height 0, and a single node
has height 1.

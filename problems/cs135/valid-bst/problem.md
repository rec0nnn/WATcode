---
title: Is it a BST?
difficulty: hard
language: isl
topics: [binary-trees]
points: 55
order: 5
---

A binary tree of numbers:

```racket
(define-struct node (key left right))
;; A BT is one of:
;; * empty
;; * (make-node Num BT BT)
```

Write `bst?`, which consumes a `BT` and produces `true` if it is a binary search tree: at every
node, every key anywhere in its left subtree is smaller than its key, and every key anywhere in
its right subtree is larger. Equal keys are not allowed. The empty tree is a BST.

```racket
;; Root 10, left child 5, and 5's right child 12:
(bst? (make-node 10 (make-node 5 empty (make-node 12 empty empty)) empty))   ; => false
```

Note that 12 is larger than its parent 5, yet the tree is not a BST: 12 sits in 10's left
subtree.

---
title: Directions to a key
difficulty: hard
language: isl
topics: [binary-trees, local]
points: 50
order: 4
---

A binary search tree of numbers:

```racket
(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.
```

Write `path-to`, which consumes a number `k` and a BST and produces the directions from the
root to the node holding `k`: a list of the symbols `'left` and `'right`. If `k` is the root's
key, the path is `empty`. If `k` isn't in the tree, produce `false`.

```racket
;; In a tree with root 8, left child 3, and 3's right child 6:
(path-to 6 t)    ; => (list 'left 'right)
```

Use the ordering, so you only search one side at each node. Careful: the recursive call may
produce `false`, and you can't `cons` onto that. Name the recursive result with `local` and
check it once.

---
title: Prune a tree
difficulty: hard
language: isl
topics: [general-trees]
points: 55
order: 3
---

A region is split into smaller regions, which can be split again:

```racket
(define-struct region (name pop subs))
;; A Region is a (make-region Str Nat (listof Region))
;; pop: the people who live in this region but in none of its subs
```

The total population of a region is its own `pop` plus the total population of each of its
subs.

Write `drop-small`, which consumes a `Region` and a natural number `limit`, and produces the
same tree without every sub-region (and everything inside it) whose total population is less
than `limit`. The region you are given always stays. Judge every sub-region by its total in the
tree you were given, before anything is dropped. Keep the remaining sub-regions in order.

```racket
(drop-small (make-region "Lakeland" 5
              (list (make-region "North" 1 (list (make-region "Pine" 40 empty)))
                    (make-region "South" 8 (list (make-region "Elm" 3 empty)))))
            10)
;; => (make-region "Lakeland" 5
;;      (list (make-region "North" 1 (list (make-region "Pine" 40 empty)))
;;            (make-region "South" 8 empty)))
```

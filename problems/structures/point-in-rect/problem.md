---
title: Inside the box
difficulty: easy
language: bsl
order: 2
---

Screen positions use `x` to the right and `y` *down*. A rectangle is stored by its top-left
corner and its size:

```racket
(define-struct pt (x y))
;; A Pt is a (make-pt Num Num)
(define-struct rect (left top width height))
;; A Rect is a (make-rect Num Num Num Num), with width and height >= 0
```

Write `inside?`, which consumes a `Pt` and a `Rect` and produces whether the point lies in the
rectangle. Points on the edge count as inside.

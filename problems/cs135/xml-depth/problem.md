---
title: Nested tags
difficulty: hard
language: isl
topics: [general-trees]
points: 60
order: 4
---

A marked-up document is a tree of tags, each with a name and the list of tags directly inside
it:

```racket
(define-struct tag (name kids))
;; A Tag is a (make-tag Sym (listof Tag))
```

The outermost tag is at depth 1, the tags inside it at depth 2, and so on. A document is
broken if some tag is inside another tag of the same name, at any depth.

Write `deepest-tag`, which consumes a `Tag`. If the document is broken, produce `false`.
Otherwise produce the name of the deepest tag; if several tags are equally deep, produce the
leftmost one's name.

```racket
(deepest-tag
 (make-tag 'page
           (list (make-tag 'list (list (make-tag 'item empty)
                                       (make-tag 'item (list (make-tag 'bold empty)))))
                 (make-tag 'bold (list (make-tag 'item empty))))))
;; => 'bold, at depth 4. 'item and 'bold both appear twice, but never inside themselves.
```

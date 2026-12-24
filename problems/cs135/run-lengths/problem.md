---
title: Run-length encoding
difficulty: hard
language: isl
topics: [local, nested-lists]
points: 55
order: 5
---

Run-length encoding compresses a list by replacing each run of equal neighbours with the
element and how many times it repeats. Write `encode`, which consumes a list of strings and
produces a list of two-element lists `(list element count)`:

```racket
(encode (list "a" "a" "b" "a"))
;; => (list (list "a" 2) (list "b" 1) (list "a" 1))
```

Encode the rest of the list first and name the result with `local`. Then the first element
either joins the first run of that result (if it's the same string) or starts a new run.

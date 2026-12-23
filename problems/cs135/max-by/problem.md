---
title: Biggest by a measure
difficulty: medium
language: isl
topics: [functional-abstraction, lists]
points: 30
order: 4
---

Write `max-by`, which consumes a function `key` from elements to numbers and a **non-empty**
list, and produces the element whose `key` is largest. If several elements tie, produce the
one that comes first.

```racket
(max-by string-length (list "fig" "banana" "kiwi"))   ; => "banana"
(max-by abs (list 3 -7 7))                           ; => -7 (first of the tie)
```

A non-empty list has a natural base case: a list with exactly one element.

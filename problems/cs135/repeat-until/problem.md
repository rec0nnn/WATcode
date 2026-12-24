---
title: Repeat until done
difficulty: medium
language: isl
topics: [functional-abstraction, generative-recursion]
points: 30
order: 5
---

Write `repeat-until`, which consumes a predicate `done?`, a function `step` and a starting
value `x`. It keeps applying `step` until the value satisfies `done?`, and produces that value.
If `x` already satisfies `done?`, it is produced unchanged.

```racket
(repeat-until even? add1 7)        ; => 8
(repeat-until empty? rest (list 1 2 3))   ; => empty
```

Unlike most recursion so far, the argument doesn't get structurally "smaller": this is
_generative_ recursion, and it only stops if `step` eventually reaches a `done?` value.

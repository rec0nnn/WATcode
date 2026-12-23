---
title: Add minutes to a clock
difficulty: medium
language: bsl
topics: [structures, functions]
points: 30
order: 4
---

A 24-hour clock shows hours (0 to 23) and minutes (0 to 59):

```racket
(define-struct clock (hours minutes))
;; A Clock is a (make-clock Nat Nat), with hours < 24 and minutes < 60
```

Write `add-minutes`, which consumes a `Clock` and a number of minutes `m` (a natural number,
possibly large) and produces the clock `m` minutes later. Clocks wrap around after 23:59.

Converting to "minutes since midnight" and back is easier than adjusting hours and minutes
separately. `quotient` and `remainder` will help.

---
title: Digit sum
difficulty: easy
language: bsl
order: 2
---

Write `digit-sum`, which consumes a natural number and produces the sum of its decimal digits.

```racket
(digit-sum 2025)   ; => 9
```

`(remainder n 10)` is the last digit of `n`, and `(quotient n 10)` is `n` with its last digit
removed. Recurse on the smaller number.

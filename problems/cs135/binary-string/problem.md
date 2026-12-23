---
title: Binary digits
difficulty: medium
language: bsl
topics: [natural-numbers, functions]
points: 30
order: 3
---

Write `binary-string`, which consumes a natural number and produces a string of its digits in
base 2, with no leading zeros (except for zero itself, which is `"0"`).

```racket
(binary-string 6)    ; => "110"
```

The last binary digit of `n` is `(remainder n 2)`, and the digits before it are the binary
digits of `(quotient n 2)`. `number->string` turns a digit into a string.

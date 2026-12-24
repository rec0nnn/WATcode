---
title: Add fractions
difficulty: medium
language: bsl
topics: [structures]
points: 35
order: 6
---

A fraction is a structure:

```racket
(define-struct frac (num den))
;; A Frac is a (make-frac Int Nat)
;; requires: den > 0
```

Write `frac-add`, which consumes two fractions and produces their sum in lowest terms: the
denominator is positive and shares no factor greater than 1 with the numerator. A sum of zero
is `(make-frac 0 1)`. The fractions you're given need not be in lowest terms themselves.

```racket
(frac-add (make-frac 1 6) (make-frac 1 3))   ; => (make-frac 1 2), not 3/6
```

BSL has `gcd` built in. Dividing by the greatest common divisor of the numerator and the
denominator reduces a fraction completely.

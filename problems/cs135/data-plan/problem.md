---
title: Phone plan bill
difficulty: easy
language: bsl
topics: [structures, functions]
points: 15
order: 3
---

A phone plan charges a monthly fee, which includes some data, plus a price for each GB used
beyond that:

```racket
(define-struct plan (monthly included per-extra))
;; A Plan is a (make-plan Num Num Num)
;; monthly: dollars per month; included: GB included; per-extra: dollars per extra GB
```

Write `bill`, which consumes a `Plan` and the GB used this month and produces the amount owed.
Using less than the included data doesn't make the bill smaller.

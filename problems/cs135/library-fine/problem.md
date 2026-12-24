---
title: Library fines
difficulty: easy
language: bsl
topics: [structures, functions]
points: 15
order: 1
---

A library records each loan as a structure:

```racket
(define-struct loan (title days-late))
;; A Loan is a (make-loan Str Int)
;; days-late is negative if the book came back early.
```

Write `fine`, which consumes a `Loan` and produces the fine in cents:

- nothing if the book came back on time or early;
- otherwise 25 cents for each day late, but never more than 500 cents.

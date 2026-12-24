---
title: Shopping cart total
difficulty: medium
language: bsl
topics: [structures, lists]
points: 25
order: 5
---

A shopping cart is a list of items, each with a unit price in cents and a quantity:

```racket
(define-struct item (name price qty))
;; An Item is a (make-item Str Nat Nat)
;; A Cart is one of:
;; * empty
;; * (cons Item Cart)
```

Write `cart-total`, which consumes a `Cart` and produces its total in cents. Any single item
whose line total (price times quantity) is 5000 cents or more gets 10% off that line.

Write a helper for one item's line total, and use it in the recursion over the cart.

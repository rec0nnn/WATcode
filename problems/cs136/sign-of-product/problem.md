---
title: Sign of a product
difficulty: easy
language: c
topics: [c-basics]
points: 10
order: 3
---

Write `sign_of_product`, which returns the sign of `a` times `b`: `1` if the product is positive,
`-1` if it is negative, and `0` if it is zero.

```c
sign_of_product(-3, 7);   // => -1
```

`a` and `b` can be any `int`, so the product itself may be far too large for an `int`, and
overflowing one is an error the tests catch. Work out the answer without multiplying `a` by `b`.

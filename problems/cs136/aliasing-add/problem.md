---
title: Add into either
difficulty: medium
language: c
topics: [pointers]
points: 30
order: 5
---

Write `frac_add_into`, which adds the fractions `*a` and `*b` and stores the sum in `*out`. The
sum's denominator is the **least common multiple** of the two denominators, and you don't reduce
the sum any further.

```c
struct fraction x = {1, 6};
struct fraction y = {3, 4};
frac_add_into(&x, &x, &y);   // like x += y
// => x is 11/12 and y is still 3/4
```

As in the example, `out` may point to the same fraction as `a`, as `b`, or as both, and `a` and
`b` may be the same fraction too. The answer must be right every time. Apart from `*out`, change
nothing.

Denominators are positive, numerators may be negative or zero, and everything you need to compute
fits in an `int` if you divide before you multiply. For example, `1/6 + 1/3` is `3/6`, not `1/2`.

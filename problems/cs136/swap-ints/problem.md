---
title: Swap two ints
difficulty: easy
language: c
topics: [pointers]
points: 10
order: 1
---

Write `swap_ints`, which takes pointers to two integers and swaps the values they point to.

```c
int x = 3;
int y = 8;
swap_ints(&x, &y);
// => x is 8 and y is 3
```

The two pointers may point to the same integer: then its value must not change. Any `int`
values can be swapped, including `INT_MIN` and `INT_MAX`, so don't use arithmetic tricks that
could overflow.

The prototype is in `support.h`.

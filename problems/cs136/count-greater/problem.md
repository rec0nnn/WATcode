---
title: Count above a threshold
difficulty: easy
language: c
topics: [arrays]
points: 10
order: 7
---

Write `count_above`, which takes an array `a` of `len` integers and a threshold `t`, and returns
how many elements are greater than `t`.

```c
int a[] = {3, 8, 5, 10, 5};
count_above(a, 5, 5);   // => 2, for 8 and 10
```

An element equal to `t` doesn't count. If `len` is 0 the answer is 0, and `a` may be `NULL`. The
elements and `t` can be any `int`. Don't change the array.

---
title: Statistics into a struct
difficulty: medium
language: c
topics: [pointers]
points: 30
order: 6
---

Write `fill_stats`, which takes an array `a` of `len` integers and a pointer to a `struct stats`,
and fills in all four fields: how many elements there are, their sum, the smallest and the
largest.

```c
int a[] = {4, -2, 9, 4};
struct stats s;
fill_stats(a, 4, &s);
// => count 4, sum 15, min -2, max 9
```

The caller's struct may hold anything before the call, so set every field. If `len` is 0, all
four fields are 0, and `a` may be `NULL`.

The elements can be any `int`. `sum` is a `long long`, because the sum may not fit in an `int`.
Don't change `a`.

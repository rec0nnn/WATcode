---
title: Merge sorted arrays
difficulty: medium
language: c
topics: [arrays]
points: 30
order: 4
---

Write `merge_sorted`, which takes two arrays sorted in non-decreasing order, `a` with `alen`
elements and `b` with `blen`, and writes all of their elements into `out` in non-decreasing
order.

```c
int a[] = {1, 4, 4, 9};
int b[] = {2, 4, 10};
int out[7];
merge_sorted(a, 4, b, 3, out);
// => out is 1 2 4 4 4 9 10
```

`out` has room for exactly `alen + blen` integers and doesn't overlap `a` or `b`; writing past
its end is a bug the tests catch. Either array may be empty (then it may be `NULL`), values may
repeat and may be negative. Don't change `a` or `b`, and don't sort `out` afterwards: take one
element at a time.

When one array runs out, the rest of the other still has to be copied.

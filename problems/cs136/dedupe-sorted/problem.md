---
title: Remove duplicates
difficulty: medium
language: c
topics: [arrays]
points: 25
order: 8
---

Write `dedupe`, which takes an array `a` of `len` integers sorted in non-decreasing order, removes
the repeated values in place, and returns the new length.

```c
int a[] = {2, 2, 5, 7, 7, 7};
dedupe(a, 6);   // => 3, and a starts with 2, 5, 7
```

One copy of every value stays, at the front of the array and still in order. What is left in the
array after the new length doesn't matter. An empty array stays empty, and `a` may then be
`NULL`.

Go through the array once, without another array: the tests use up to 200000 elements, so shifting
everything left for each duplicate is too slow.

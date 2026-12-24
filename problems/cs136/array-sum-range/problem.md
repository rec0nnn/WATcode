---
title: Sum of a slice
difficulty: easy
language: c
topics: [arrays]
points: 10
order: 6
---

Write `sum_slice`, which returns the sum of the elements of `a` from index `i` up to, but not
including, index `j`.

```c
int a[] = {5, 1, 4, 2, 8};
sum_slice(a, 1, 4);   // => 7, which is 1 + 4 + 2
```

The indices are always valid: `0 <= i <= j`, and `j` is at most the length of the array. When
`i` equals `j` the slice is empty and its sum is 0. Reading `a[j]` is a bug the tests catch when
`j` is the length of the array. The sum fits in an `int`.

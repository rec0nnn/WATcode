---
title: First at least
difficulty: medium
language: c
topics: [efficiency]
points: 30
order: 1
efficiency: true
---

Write `first_at_least`, which takes an array of `len` integers sorted in non-decreasing order
and a value `x`, and returns the index of the first element that is at least `x`.

```c
int a[] = {2, 5, 5, 5, 9};
first_at_least(a, 5, 5);   // => 1, the first of the three 5s
```

If every element is less than `x` (or the array is empty), return `len`. The array may hold
repeated values and negative numbers.

It must run in O(log n) time: the tests call it many times on arrays of up to a million
elements, so walking the array from the front is too slow. Keep a range `[lo, hi)` that is
known to contain the answer, and halve it each step.

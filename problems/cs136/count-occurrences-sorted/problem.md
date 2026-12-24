---
title: Count in sorted data
difficulty: medium
language: c
topics: [efficiency]
points: 30
order: 4
efficiency: true
---

Write `count_sorted`, which takes an array `a` of `len` integers sorted in non-decreasing order
and a value `x`, and returns how many elements are equal to `x`.

```c
int a[] = {1, 3, 3, 3, 8};
count_sorted(a, 5, 3);   // => 3
```

If `x` isn't in the array, or the array is empty, return 0. `x` and the elements can be any `int`.

It must run in O(log n) time, where n is `len`, **however many copies there are**: the tests call
it many times on arrays of a million elements, some with hundreds of thousands of copies of `x`.
Finding one copy and walking out from it is too slow. Search for the two ends of the copies
instead.

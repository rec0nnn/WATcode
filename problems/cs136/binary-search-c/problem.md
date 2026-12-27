---
title: Binary search
difficulty: easy
language: c
topics: [efficiency]
points: 15
order: 2
efficiency: true
---

Write `binary_search`, which takes an array of `len` integers in strictly increasing order and a
value `x`, and returns the index of `x` in the array, or `-1` if `x` isn't there.

```c
int a[] = {-4, 0, 3, 8, 15};
binary_search(a, 5, 8);   // => 3
```

Because the values strictly increase, each one appears at most once. The array may be empty
(`len` is 0) and may hold negative numbers.

It must run in O(log n) time: the tests search arrays of a million elements a hundred thousand
times, so checking the elements one by one is too slow. Compare `x` with the middle of the part
that could still hold it, and throw away the half that can't.

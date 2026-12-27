---
title: K-th of two arrays
difficulty: hard
language: c
topics: [efficiency]
points: 75
order: 5
efficiency: true
---

Write `kth_of_two`, which takes two arrays, each sorted in non-decreasing order, and returns the
`k`-th smallest of all their elements together. The smallest is number 1.

```c
int a[] = {1, 4, 4, 9};
int b[] = {2, 4, 10};
kth_of_two(a, 4, b, 3, 5);   // => 4, since together they are 1 2 4 4 4 9 10
```

Repeated values count every time they appear, as in the example. The arrays can have very different
lengths, and one of them may be empty (then it may be `NULL`). `k` is from 1 to the total number of
elements. The elements can be any `int`. Don't change the arrays.

It must run in O(log n) time, where n is the total number of elements, up to a million. The tests
call it 50000 times on large arrays, so merging them, even only up to the `k`-th element, is too
slow.

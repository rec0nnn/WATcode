---
title: Smallest missing number
difficulty: hard
language: c
topics: [arrays]
points: 70
order: 5
efficiency: true
---

Write `first_missing`, which returns the smallest **positive** integer that isn't in an array `a` of
`len` integers.

```c
int a[] = {3, 7, -1, 1, 2, 3};
first_missing(a, 6);   // => 4
```

The elements can be any `int`, in any order, and may repeat. If the array is empty, the answer is 1,
and `a` may be `NULL`.

Use O(n) time and O(1) extra space, where n is `len`, which can be up to 500000. So there is no time
to sort the array or to search it for 1, then 2, and so on, and there is no room for a second array,
of any type. You may change the array: what is left in it afterwards doesn't matter.

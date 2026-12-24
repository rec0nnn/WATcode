---
title: Generic sort
difficulty: medium
language: c
topics: [adts]
points: 35
order: 3
---

Write `sort_any`, which sorts an array of any type of element in place, in non-decreasing order.
It takes a pointer to the first element, the number of elements `n`, the size of one element in
bytes, and a function that compares two elements.

```c
int a[] = {30, -4, 12};
sort_any(a, 3, sizeof(int), compare_ints);
// => a is -4 12 30
```

`compare` takes pointers to two elements. It returns a negative number if the first goes before
the second, a positive number if it goes after, and 0 if they are equal. The number can be any
size, not just -1 or 1.

The sort must be **stable**: elements that compare as equal stay in the order they were in. Use
insertion sort, and don't call `qsort`. `n` is from 0 to 1000 and `size` from 1 to 100. When `n` is
0, `base` may be `NULL`.

You can't index a `void *`. Convert it to a `char *`: element `i` then starts at `base + i * size`,
and `memcpy` moves one.

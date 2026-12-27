---
title: Copy an array
difficulty: easy
language: c
topics: [dynamic-memory]
points: 15
order: 4
---

Write `copy_array`, which returns a new array, allocated with `malloc`, holding the same `len`
integers as `a`.

```c
int a[] = {3, 1, 4};
int *b = copy_array(a, 3);
b[0] = 100;
// => b is 100 1 4 and a is still 3 1 4
free(b);
```

The caller owns the copy and frees it. If `len` is 0, return `NULL` without allocating; `a` may
then be `NULL` too. You may assume `malloc` never fails.

`malloc` takes a number of **bytes**, not a number of elements.

---
title: Remove in place
difficulty: medium
language: c
topics: [arrays]
points: 25
order: 3
---

Write `remove_value`, which removes every copy of `x` from the array `a` of `len` integers and
returns the new length. The values that stay keep their order and fill the front of the array.

```c
int a[] = {3, 7, 7, 1, 7, 4};
int n = remove_value(a, 6, 7);
// => n is 3, and a starts 3, 1, 4
```

What is left in `a[n]` to `a[len - 1]` doesn't matter. `len` may be 0 (then `a` may be `NULL`),
and every element may match. Work in place: no second array and no `malloc`.

Keep a second index for the next free spot, and copy each value you keep there.

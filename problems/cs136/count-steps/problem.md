---
title: Count the comparisons
difficulty: easy
language: c
topics: [efficiency]
points: 20
order: 3
---

How much work does binary search save? Write two functions that search for `x` in an array of
`len` different integers in increasing order. Neither returns where `x` is: each returns **how
many elements it looked at**.

- `linear_steps` looks at `a[0]`, `a[1]`, and so on, until it finds `x` or has looked at every
  element. It doesn't stop early at an element greater than `x`.
- `binary_steps` starts with `lo = 0` and `hi = len - 1`. While `lo <= hi`, it looks at the
  element at `mid = lo + (hi - lo) / 2`. If that is `x`, it stops. If it is less than `x`, `lo`
  becomes `mid + 1`; otherwise `hi` becomes `mid - 1`.

```c
int a[] = {1, 4, 6, 9, 12, 15, 20};
linear_steps(a, 7, 12);   // => 5
binary_steps(a, 7, 12);   // => 3, after looking at 9, 15 and 12
```

Looking at an element counts once, however many times you compare it. The element that is `x`
counts too. For an empty array both return 0, and `a` may be `NULL`.

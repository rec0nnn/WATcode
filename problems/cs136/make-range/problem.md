---
title: Allocate a range
difficulty: easy
language: c
topics: [dynamic-memory]
points: 10
order: 2
---

Write `make_range`, which takes two integers `a` and `b` and returns a new array, allocated with
`malloc`, holding `a, a + 1, ..., b - 1` in that order (`b - a` ints in all).

```c
int *r = make_range(3, 7);
print_ints(r, 4);   // => 3 4 5 6
free(r);
```

If `b <= a` the range is empty: return `NULL` without allocating. Both `a` and `b` are between
-1,000,000 and 1,000,000, and either may be negative.

The caller owns the array and frees it with `free`; the tests check for leaks and for writes past
the end of the block. The array must outlive the call, so it can't be a local variable.

---
title: Filter into new memory
difficulty: medium
language: c
topics: [dynamic-memory]
points: 30
order: 3
---

Write `filter_above`, which takes an array `a` of `len` integers and a threshold `t`, and
returns a new array, allocated with `malloc`, holding the elements of `a` that are greater than
`t`, in their original order. It stores how many there are in `*out_len`.

```c
int a[] = {4, 9, -1, 12, 9, 3};
int n;
int *big = filter_above(a, 6, 4, &n);
print_ints(big, n);   // => 9 12 9  (and n is 3)
free(big);
```

The new array must be **exactly** the right size: room for `*out_len` ints, no more. The tests
measure the block with `block_bytes` from `support.h`. If no element is greater than `t` (or
`len` is 0), set `*out_len` to 0 and return `NULL` without allocating. When `len` is 0, `a` may
be `NULL`. Don't change `a`.

The caller owns the new array and frees it; the tests check for leaks. Count the matches first,
so you know how much to allocate.

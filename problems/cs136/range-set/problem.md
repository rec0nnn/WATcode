---
title: Set of ranges
difficulty: hard
language: c
topics: [modularization]
points: 80
order: 3
---

`support.h` is the interface of a module for sets of integers. Whole ranges are added and removed at
once, and a range can hold billions of integers, so a set can't store them one by one. It keeps a
list of ranges instead. Write the module: define `struct range_set` in your file, then the eight
functions of the interface.

```c
struct range_set *s = rs_create();
rs_add(s, 1, 10);
rs_add(s, 20, 30);
rs_remove(s, 5, 6);
print_set(s);          // => [1..4] [7..10] [20..30]
rs_add(s, 5, 19);
print_set(s);          // => [1..30]
rs_contains(s, 12);    // => true
rs_count(s);           // => 30
rs_destroy(s);
```

- `rs_add` adds every integer from `lo` to `hi`, both included, and `rs_remove` removes them. Some of
  them, or all, may already be in the set, or not in it.
- `rs_contains` returns whether `x` is in the set, and `rs_count` how many integers are.
- `rs_ranges` returns how many ranges make up the set, and `rs_get` finds the one at `index`, counting
  from 0 in increasing order. These ranges are always **as long as possible**: 1 to 4 and 5 to 9 are
  the single range 1 to 9.
- `rs_create` returns a new empty set, allocated with `malloc`. `rs_destroy` frees it, and the tests
  check for memory leaks.

`lo` and `hi` can be any `int` with `lo <= hi`, including the smallest and the largest. A set may be
made of thousands of ranges, and there may be several sets at once. You may assume allocation never
fails.

---
title: Pointer chain
difficulty: hard
language: c
topics: [pointers]
points: 50
order: 3
---

An array of `struct cell` links its cells into a chain: each cell's `next` is the index of
the cell that follows it, or `-1` if nothing does. Write `cycle_start`, which follows the
chain from index `start`. If the walk reaches a `next` of `-1`, return `NULL`. Otherwise the
walk goes round a loop forever: return a pointer to the first cell of that loop, which is the
first cell the walk would visit a second time.

```c
// index:  0  1  2  3  4
// next:   1  2  3  4  2
const struct cell *p = cycle_start(cells, 5, 0);
// => p is &cells[2]: the walk 0, 1, 2, 3, 4 comes back to 2, and cells 0 and 1 are not
//    part of the loop
```

The array has from 1 to 1,000,000 cells, `0 <= start < len`, and every `next` is `-1` or an
index of the array. A cell may be its own `next`. The array is `const`: you may not change it.

Use O(len) time and O(1) extra space: no second array and no `malloc`.

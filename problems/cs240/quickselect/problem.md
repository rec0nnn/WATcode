---
title: Quickselect
difficulty: medium
language: cpp
topics: [sorting-selection]
points: 30
order: 1
efficiency: true
---

Write `kth_smallest`, which returns the `k`-th smallest of `values`, counting from 1 and
counting repeated values separately. It gets its own copy of `values`, so it may rearrange it.

```cpp
kth_smallest({7, 2, 9, 2, 5}, 3);   // => 5: in order the values are 2, 2, 5, 7, 9
```

There are between 1 and 10^6 values, each between -10^9 and 10^9, and `1 <= k <= n`. The
values may already be sorted, sorted backwards, or all equal. Your solution must run in
expected O(n) time; anything quadratic on any of those inputs will run out of time.

Pick the pivot at random, split the values into those less than, equal to and greater than
it, and continue only in the part that holds position `k`.

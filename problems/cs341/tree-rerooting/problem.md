---
title: Walking totals for every hut
difficulty: hard
language: cpp
topics: [dp-trees-graphs]
points: 65
order: 1
efficiency: true
---

A park has `n` huts joined by `n - 1` trails, so that there is exactly one route between any
two huts: the trails form a tree. Each trail has a length, and hut `j` holds `hikers[j]`
hikers. Write `walking_totals`, which returns, for every hut `i`, the total distance walked if
every hiker in the park walks to hut `i`: the sum over all huts `j` of
`hikers[j] * dist(i, j)`.

```cpp
// The path 0 - 1 - 2, with trails of length 2 and 5, and hut 3 off hut 1 by length 1.
// Huts 0 to 3 hold 3, 0, 1 and 2 hikers.
walking_totals(4, {3, 0, 1, 2}, {{0, 1, 2}, {1, 2, 5}, {1, 3, 1}});
// => {13, 13, 33, 15}
```

`n` is between 1 and 200000, `hikers` has `n` entries, each between 0 and 10000 (a hut may be
empty), and trail lengths are between 1 and 10000. The tree can be a single path through all
200000 huts. Totals can exceed 2^31, so compute them in `long long`; they always fit. Your
solution must run in O(n) or O(n log n) time.

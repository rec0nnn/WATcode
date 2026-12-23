---
title: Distances from every vertex
difficulty: hard
language: cpp
topics: [dp-trees-graphs]
points: 65
order: 1
efficiency: true
---

A park has `n` huts joined by `n - 1` trails, so that there is exactly one route between any
two huts: the trails form a tree. Each trail has a length. Write `distance_sums`, which
returns, for every hut, the sum of the route lengths from it to all the other huts.

```cpp
// The path 0 - 1 - 2, with trails of length 2 and 5, and hut 3 off hut 1 by length 1.
distance_sums(4, {{0, 1, 2}, {1, 2, 5}, {1, 3, 1}});
// => {12, 8, 18, 10}
```

`n` is between 1 and 200000, trail lengths are between 1 and 10000, and the tree can be a
single path through all 200000 huts. A search from every hut takes O(n^2) time, which is too
slow: your solution must run in O(n) or O(n log n) time.

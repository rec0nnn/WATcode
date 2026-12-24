---
title: Second best MST
difficulty: hard
language: cpp
topics: [spanning-trees]
points: 60
order: 1
---

The roads between `n` towns connect them all. A spanning tree is a set of `n - 1` roads that
still connects every town. Pick a minimum spanning tree `T`. Write `second_best_mst`, which
returns the smallest total cost of a spanning tree whose set of roads is different from
`T`'s. Roads are told apart by their position in the list, even when two join the same
towns at the same cost. If the roads are themselves a tree, there is no other spanning tree:
return `-1`.

```cpp
second_best_mst(4, {{0, 1, 1}, {1, 2, 2}, {2, 3, 3}, {0, 3, 4}, {0, 2, 5}});
// => 7: the MST costs 6, and the roads 0-1, 1-2 and 0-3 cost 7
```

`n` is between 2 and 100000, there are at most 200000 roads, costs are between 1 and `10^9`,
and no road joins a town to itself. Your solution must run in O(m log n) time, where `m` is
the number of roads.

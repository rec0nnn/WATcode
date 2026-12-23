---
title: Maximum flow
difficulty: medium
language: cpp
topics: [network-flow]
points: 40
order: 1
---

A network has vertices `0` to `n - 1` and directed pipes, each able to carry up to its
`capacity` from `from` to `to`. Write `max_flow`, which returns the most flow that can be sent
from `source` to `sink`, using the Edmonds-Karp algorithm: while the residual network has a
path from `source` to `sink`, find a shortest one with breadth-first search and push as much
flow along it as it can take.

```cpp
max_flow(4, {{0, 1, 3}, {0, 2, 2}, {1, 2, 5}, {1, 3, 2}, {2, 3, 3}}, 0, 3);
// => 5
```

`n` is between 2 and 500, there are at most 5000 pipes, capacities are between 0 and `10^9`,
and `source` and `sink` are different. Two pipes may join the same pair of vertices, in the
same direction or in opposite directions, and each counts separately. The answer can be
larger than an `int`.

Give each pipe a reverse edge in the residual network so that later paths can undo earlier
flow; storing them at indices `2i` and `2i + 1` lets you find one from the other with `i ^ 1`.

---
title: BFS distances
difficulty: easy
language: cpp
topics: [graph-traversal]
points: 10
order: 1
---

Write `bfs_distances`, which takes an undirected graph on the vertices `0` to `n - 1` as
adjacency lists, and a vertex `source`, and returns a vector whose entry `v` is the fewest
edges on any path from `source` to `v`. A vertex that `source` cannot reach gets `-1`, and
`source` itself gets `0`.

```cpp
// Edges 0-1, 0-2, 1-3, 2-3, 3-4; vertex 5 has none.
bfs_distances(6, undirected(6, {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}}), 0);
// => {0, 1, 1, 2, 3, -1}
```

`n` is between 1 and 200000, the graph has at most 400000 edges, and it has no edges from a
vertex to itself. `support.h` declares the function and gives `undirected`, which builds the
lists from a list of edges, and `print_ints`. Use a queue: vertices leave it in order of their
distance.

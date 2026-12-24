---
title: Cheapest route on a map
difficulty: medium
language: cpp
topics: [shortest-paths]
points: 30
order: 1
---

A map is a grid of cells, each with a toll you pay for standing on it. Write
`cheapest_route`, which returns the cheapest total toll of a walk from the top-left cell to
the bottom-right cell. Each step goes to the cell above, below, left or right, and you pay
for every cell you stand on, including the first and the last.

```cpp
cheapest_route({{1, 9, 1, 1, 1},
                {1, 9, 1, 9, 1},
                {1, 1, 1, 9, 1}});
// => 11: down the left side, up through the middle, along the top and down the right
```

The grid has between 1 and 1000 rows and columns, and every toll is between 0 and 10000, so
the answer may not fit in an `int`. The cheapest walk can go up and left as well as down and
right. Treat each cell as a vertex and run Dijkstra's algorithm with a priority queue; the
cost of an edge is the toll of the cell it enters.

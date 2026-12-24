---
title: kd-tree range query
difficulty: medium
language: cpp
topics: [range-search]
points: 35
order: 1
efficiency: true
---

A map holds `points`, and each `Box` is a rectangle someone drew on it. Write `range_report`,
which returns, for each box in order, the points inside it. A point on the edge of a box is
inside it. List each box's points by increasing `x`, and points with the same `x` by
increasing `y`.

```cpp
range_report({{1, 5}, {4, 2}, {7, 7}, {4, 9}, {2, 2}},
             {{2, 7, 2, 7}, {0, 1, 0, 1}});
// => {{(2,2), (4,2), (7,7)}, {}}: box {x1, x2, y1, y2} = {2, 7, 2, 7} has (2,2) and (7,7) on its edges
```

No two points are the same, but many may share an `x` or a `y`. There are at most 10^5
points and at most 2 * 10^5 boxes, coordinates are between 0 and 10^9, and the boxes hold at
most 10^6 points in all. Checking every point against every box is too slow.

Build a 2D kd-tree that splits at the median by `x`, then by `y` one level down, and so on;
a point equal to the split value can end up on either side, so search each side whose half
of the plane can still meet the box.

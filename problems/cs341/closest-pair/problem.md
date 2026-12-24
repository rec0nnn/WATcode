---
title: Closest pair of points
difficulty: medium
language: cpp
topics: [divide-and-conquer]
points: 45
order: 1
efficiency: true
---

Write `closest_pair`, which takes a list of points in the plane and returns the smallest
squared distance between two of them. The squared distance between `(x1, y1)` and `(x2, y2)`
is `(x1 - x2)^2 + (y1 - y2)^2`.

```cpp
closest_pair({{0, 0}, {5, 4}, {3, 1}, {9, 9}, {4, 3}});
// => 2, between (5, 4) and (4, 3)
```

There are between 2 and 200000 points, with coordinates between `-10^9` and `10^9`, and the
same point may appear more than once (the answer is then 0). Checking every pair is too slow
for 200000 points: your solution must run in O(n log n) time. A squared distance can be close
to `8 * 10^18`, so compute it in `long long`.

Split the points at the median `x`, solve both halves, and then compare only the points near
the dividing line, in order of `y`.

---
title: Overlapping rectangles
difficulty: medium
language: c
topics: [c-basics]
points: 25
order: 4
---

Write `rect_overlap`, which takes two `struct rect` values and returns the rectangle where they
overlap.

A rectangle covers `width` units to the right of `x` and `height` units up from `y`, so
`(x, y)` is its bottom-left corner. Its sides are parallel to the axes.

```c
struct rect a = {0, 0, 5, 4};   // x, y, width, height
struct rect b = {3, 1, 6, 2};
rect_overlap(a, b);   // => {3, 1, 2, 2}
```

If the two share no area, return `{0, 0, 0, 0}`. That includes rectangles that only touch along
an edge or at a corner.

`x` and `y` are from -1000000 to 1000000, and `width` and `height` are from 1 to 1000000.
Find the left, right, bottom and top sides of the overlap first.

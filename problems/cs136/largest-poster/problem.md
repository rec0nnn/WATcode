---
title: Largest poster
difficulty: hard
language: c
topics: [arrays]
points: 75
order: 5
efficiency: true
---

A wall is made of `len` columns side by side, each 1 unit wide, and column `i` is `height[i]` units
high. They all stand on the same floor. Write `largest_poster`, which returns the area of the largest
rectangular poster that fits on the wall. Its sides are upright and level, and no part of it may stick
out past the columns behind it.

```c
int height[] = {2, 1, 5, 6, 2, 3};
largest_poster(height, 6);   // => 10
//        #
//      # #
//      # #        the poster covers the columns of heights 5 and 6
//      # #   #    and is 5 units high
//  #   # # # #
//  # # # # # #
```

Heights are from 0 to 1000000000, and `len` is from 0 to 200000. An empty wall, or one where every
height is 0, has no room for a poster: return 0. The area may be too large for an `int`, so the
function returns a `long long`. Don't change the array.

It must run in O(n log n) time or better, where n is `len`, whatever the heights are. Looking at every
pair of columns, or walking left and right from every column, is too slow. You may allocate memory;
the tests check that you free it.

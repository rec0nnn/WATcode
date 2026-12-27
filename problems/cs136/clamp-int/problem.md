---
title: Clamp a value
difficulty: easy
language: c
topics: [c-basics]
points: 10
order: 1
---

Write `clamp`, which returns `x` limited to the closed range from `lo` to `hi`: `lo` if `x` is
below the range, `hi` if it is above, and `x` itself otherwise.

```c
clamp(15, 0, 10);   // => 10
```

You may assume `lo <= hi`. The range may hold a single value (`lo == hi`), and any `int` values
can appear, including negatives, `INT_MIN` and `INT_MAX`.

The prototype is in `support.h`.

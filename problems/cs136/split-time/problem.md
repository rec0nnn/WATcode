---
title: Split seconds
difficulty: medium
language: c
topics: [pointers]
points: 25
order: 4
---

Write `split_seconds`, which splits a number of seconds into hours, minutes and seconds. It
stores them through three pointers and returns `true`.

```c
int h = 0;
int m = 0;
int s = 0;
split_seconds(3725, &h, &m, &s);   // => true, and h, m, s are 1, 2, 5
```

Minutes and seconds are always from 0 to 59. Hours have no limit: 100000 seconds is 27 hours,
46 minutes and 40 seconds.

If `total` is negative, or **any** of the three pointers is `NULL`, return `false` and store
nothing at all, not even through the pointers that are fine. When they aren't `NULL`, the
pointers point to three different integers.

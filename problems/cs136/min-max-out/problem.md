---
title: Minimum and maximum
difficulty: easy
language: c
topics: [pointers]
points: 15
order: 2
---

Write `min_max3`, which takes three integers and two pointers. It stores the smallest of the
three in `*min` and the largest in `*max`, and returns nothing.

```c
int lo = 0;
int hi = 0;
min_max3(4, -2, 7, &lo, &hi);
// => lo is -2 and hi is 7
```

The three values can be any `int` and may be equal. `min` and `max` always point to two
different integers, and nothing else may change.

Compare every value with the best so far, not just neighbouring pairs.

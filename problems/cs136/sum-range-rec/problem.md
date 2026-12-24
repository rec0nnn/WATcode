---
title: Sum of a range, recursively
difficulty: medium
language: c
topics: [c-basics]
points: 25
order: 5
---

Write `sum_between`, which returns the sum of all the integers from `a` to `b`, including both
ends. The ends may come in either order.

```c
sum_between(3, 6);   // => 18, which is 3 + 4 + 5 + 6
```

Write it with recursion: no loops, and no formula for the sum. `a` and `b` are from -5000 to
5000, and they may be equal, in which case the sum is that one number.

`sum_between(6, 3)` is the same sum as `sum_between(3, 6)`, so one case can hand over to another.

---
title: Seconds between times
difficulty: medium
language: c
topics: [c-basics]
points: 25
order: 2
---

Write `seconds_between`, which takes two times of the same day as `struct time` values and
returns how many seconds apart they are. The answer is never negative: the times may come in
either order.

```c
struct time a = {10, 59, 30};   // 10:59:30
struct time b = {11, 0, 15};    // 11:00:15
seconds_between(a, b);   // => 45
```

`support.h` defines `struct time` with the fields `hour` (0 to 23), `minute` (0 to 59) and
`second` (0 to 59). Both times are valid, and they may be equal.

Turning each time into a number of seconds since midnight makes the rest easy.

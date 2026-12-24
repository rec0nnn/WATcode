---
title: Count the inner steps
difficulty: easy
language: cpp
topics: [asymptotic-analysis]
points: 10
order: 1
efficiency: true
---

Write `count_steps`, which returns exactly how many times `step()` runs in this loop nest:

```cpp
for (long long i = 0; i < n; i++)
  for (long long j = i; j < n; j++)
    for (long long k = 0; k < j - i; k++)
      step();
```

```cpp
count_steps(4);   // => 10
```

`n` is between 0 and 2,000,000. The answer for the largest `n` is about 1.3 * 10^18: it fits
in a `long long`, but running the loops would take far longer than the 2 second limit, and a
`double` can't hold it exactly. Find a closed form: count the steps for one pair `(i, j)`, then
add them up.

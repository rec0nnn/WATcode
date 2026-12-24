---
title: Zero-sum stretches
difficulty: hard
language: cpp
topics: [hashing]
points: 50
order: 1
efficiency: true
---

A warehouse logs how its stock changed in each hour: deliveries are positive, shipments
negative. A stretch is one or more consecutive hours, and it is balanced if the stock at its
end is the same as at its start, that is, its changes add up to 0. Write `balanced_stretches`,
which returns how many stretches of `change` are balanced.

```cpp
balanced_stretches({3, -3, 0, 2, -2});
// => 6: hours 0-1, 0-2, 0-4, 2-2, 2-4 and 3-4 (counting from 0)
```

There are between 1 and 10^6 hours, and each change is between -10^9 and 10^9. Your solution
must run in expected O(n) time; anything quadratic will run out of time.

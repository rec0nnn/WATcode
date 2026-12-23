---
title: 0/1 knapsack
difficulty: medium
language: cpp
topics: [dynamic-programming]
points: 35
order: 1
---

Write `best_value`, which takes a weight `capacity` and a list of items, each with a weight
and a value, and returns the largest total value of a selection of the items whose total
weight is at most `capacity`. Each item can be taken once or not at all.

```cpp
best_value(9, {{4, 9}, {3, 7}, {5, 12}, {2, 3}});
// => 21, from the items of weight 4 and 5
```

Taking the best value per unit of weight first doesn't work: here it takes the items of weight
5 and 3 for a value of 19. `capacity` is between 0 and 20000, there are at most 500 items,
weights are between 1 and 20000, and values are between 0 and `10^9`, so the total needs a
`long long`. Two items may be identical, and each copy can be taken once.

Keep `best[w]`, the best value within weight `w` using the items so far, and update it for
each new item with `w` running downwards, so that no item is counted twice.

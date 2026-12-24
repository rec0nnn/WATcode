---
title: Partition a list
difficulty: medium
language: isl+
topics: [functional-abstraction]
points: 35
order: 11
---

Write `partition-by`, which consumes a predicate `pred?` and a list, and produces a list of two
lists: first the items for which `pred?` is true, then the items for which it is false. Both
keep the items in their original order.

```racket
(partition-by even? (list 1 2 3 4 5))   ; => (list (list 2 4) (list 1 3 5))
```

Do it in a single `foldr`, without `filter`: the value you build up is the pair of lists, and
it starts as `(list empty empty)`.

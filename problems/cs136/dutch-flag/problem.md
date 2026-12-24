---
title: Three-way partition
difficulty: hard
language: c
topics: [arrays]
points: 55
order: 5
---

Write `partition3`, which rearranges the array `a` of `len` integers around `pivot`: first
every element less than `pivot`, then every element equal to it, then every element greater.
The order inside each of the three groups doesn't matter, and any group may be empty.

```c
int a[] = {5, 9, 0, 5, 7, 2};
partition3(a, 6, 5);
// => a might become {0, 2, 5, 5, 7, 9} or {2, 0, 5, 5, 9, 7}, but never {0, 5, 9, 5, 2, 7}
```

The tests print each group with its values sorted, like `[0 2] [5 5] [7 9]`, or report that
the array isn't partitioned. The array keeps the same values, only moved. `len` is from 0 to
1,000,000 (`a` may be `NULL` when it is 0) and the values and `pivot` can be any `int`.

Work in place with one pass over the array: O(len) time and O(1) extra space, so no second
array, no `malloc` and no sorting.

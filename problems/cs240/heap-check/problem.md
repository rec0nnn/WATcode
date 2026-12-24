---
title: Is it a heap?
difficulty: easy
language: cpp
topics: [priority-queues]
points: 10
order: 1
---

An array stores a binary tree level by level: index 0 is the root, and the children of index
`i` are `2i + 1` and `2i + 2`. Write `first_heap_violation`, which returns the smallest index
`i > 0` whose value is larger than its parent's, or `-1` if the array is a max-heap.

```cpp
first_heap_violation({9, 7, 8, 3, 8, 1});
// => 4: the parent of index 4 is index 1, and 8 > 7
```

A child equal to its parent is fine. An empty array and an array of one value are heaps. The
array has at most 10^6 values, each between -10^9 and 10^9.

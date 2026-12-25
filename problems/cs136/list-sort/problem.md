---
title: Sort a chain of nodes
difficulty: hard
language: c
topics: [linked-lists]
points: 70
order: 5
efficiency: true
---

Write `list_sort`, which sorts a linked list in non-decreasing order and returns its new first node.

```c
// list: 4 -> 1 -> 3 -> 1
struct node *sorted = list_sort(list);
// sorted: 1 -> 1 -> 3 -> 4
```

Change only the `next` pointers: don't allocate or free any nodes, don't change any `value`, and
don't copy the values or the nodes' addresses into an array. The sort must be **stable**: nodes with
equal values stay in the order they were in. An empty list (`NULL`) stays empty.

It must run in O(n log n) time for every list of n nodes, whatever order it starts in. The tests go
up to 200000 nodes. That also means that a function that calls itself once for every node runs out
of stack space.

`support.h` gives you `struct node` and the helpers the tests use (`list_of`, `print_list` and
`free_list`).

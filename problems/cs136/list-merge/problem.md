---
title: Zip sorted chains together
difficulty: hard
language: c
topics: [linked-lists]
points: 50
order: 5
---

Write `list_merge`, which takes two linked lists, each sorted in non-decreasing order, and joins
all of their nodes into one sorted list. It returns the first node of the result.

```c
// a: 1 -> 4 -> 6
// b: 2 -> 4 -> 9 -> 12
struct node *all = list_merge(a, b);
// all: 1 -> 2 -> 4 -> 4 -> 6 -> 9 -> 12
```

Don't allocate or free any nodes, and don't change any `value`: change only the `next` pointers.
When values are equal, the nodes from `a` come before the nodes from `b`, and nodes from the same
list stay in the order they were in.

Either list may be empty (`NULL`), or both. The lists share no nodes. Each may have up to 200000
nodes, so it must run in time proportional to their total length, and a function that calls itself
once for every node runs out of stack space.

`support.h` gives you `struct node` and the helpers the tests use (`list_of`, `print_list` and
`free_list`).

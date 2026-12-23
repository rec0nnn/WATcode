---
title: Reverse a list
difficulty: medium
language: c
topics: [linked-lists]
points: 30
order: 2
---

Write `list_reverse`, which reverses a linked list **in place** and returns its new first node.

```c
// list: 1 -> 2 -> 3 -> 4
struct node *r = list_reverse(list);
// r: 4 -> 3 -> 2 -> 1
```

Don't allocate or free any nodes, and don't change any `value`: reverse the list by changing
the `next` pointers only. The node that was last becomes the first, and the node that was
first becomes the last, with `next` set to `NULL`. An empty list (`NULL`) stays empty.

`support.h` gives you `struct node` and the helpers the tests use (`list_of`, `print_list`
and `free_list`).

Walk the list once, keeping a pointer to the part you have already reversed.

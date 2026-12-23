---
title: Remove every match
difficulty: medium
language: c
topics: [linked-lists, dynamic-memory]
points: 30
order: 1
---

Write `remove_all`, which removes every node holding `value` from a linked list and returns
the (possibly new) first node.

```c
// list: 5 -> 1 -> 5 -> 2
struct node *rest = remove_all(list, 5);
// rest: 1 -> 2
```

Every node of the list was allocated with `malloc`, and the list owns them. Removing a node
means **freeing it**: the tests check for memory leaks, so unlinking a node without freeing it
fails. Nodes that stay must not be freed or copied; keep the ones you already have.

If every node matches, return `NULL`. An empty list (`NULL`) stays empty.

`support.h` gives you `struct node` and the helpers the tests use (`list_of`, `print_list`
and `free_list`). You may call them too.

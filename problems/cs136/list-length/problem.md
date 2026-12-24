---
title: Length of a list
difficulty: easy
language: c
topics: [linked-lists]
points: 10
order: 3
---

Write `list_length`, which returns how many nodes a linked list has.

```c
// list: 7 -> 7 -> 2
list_length(list);   // => 3
```

The empty list is `NULL`, and its length is 0. Don't change or free any nodes: the caller still
owns the list.

`support.h` gives you `struct node` and the helpers the tests use (`list_of`, `print_list` and
`free_list`).

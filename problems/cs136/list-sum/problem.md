---
title: Sum a list
difficulty: easy
language: c
topics: [linked-lists]
points: 10
order: 4
---

Write `list_sum`, which returns the sum of the values in a linked list.

```c
// list: 4 -> -1 -> 10
list_sum(list);   // => 13
```

The empty list is `NULL`, and its sum is 0. The values can be any `int`, so the sum may be too
large for an `int`: the function returns a `long long`, and you need one to add up in as well.
Don't change or free any nodes.

`support.h` gives you `struct node` and the helpers the tests use (`list_of`, `print_list` and
`free_list`).

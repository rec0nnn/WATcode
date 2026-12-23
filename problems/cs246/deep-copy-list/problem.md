---
title: Copy a linked list
difficulty: medium
language: cpp
topics: [big-five]
points: 30
order: 2
---

`support.h` declares `IntList`, a singly linked list of `int`s that owns its nodes: its
destructor deletes every one. Everything is written except the two copy operations. Write them
in your file:

- `IntList(const IntList &other)`: a new list holding the same values in the same order.
- `IntList &operator=(const IntList &other)`: makes this list hold the same values as `other`,
  in order, and returns `*this`.

Copies must be **deep**: each list owns its own nodes, so changing one never changes the
other, and each list's destructor frees only its own nodes. Assignment must free the nodes the
list held before, and assigning a list to itself (`a = a`) must leave it unchanged.

```cpp
IntList a;
a.push_back(1); a.push_back(2); a.push_back(3);
IntList b = a;
b.set(0, 9);
a.print();   // => [1 2 3]
b.print();   // => [9 2 3]
```

The tests check for memory leaks, double frees and use after free. Your file may use the
private `Node` struct and the members `head_` and `size_`, and may call `clear()`.

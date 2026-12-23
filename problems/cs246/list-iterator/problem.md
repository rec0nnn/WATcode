---
title: List iterator
difficulty: medium
language: cpp
topics: [encapsulation]
points: 30
order: 1
---

`support.h` declares `NumberList`, a singly linked list of `int`s whose `Node` struct is
private. Give it an iterator so callers can walk it without ever seeing a node. Write these in
your file:

- `NumberList::Iterator::Iterator(Node *node)`: an iterator at `node`.
- `int &operator*() const`: the value at the iterator's node. It's a reference, so
  `*it = 5` changes the list.
- `Iterator &operator++()`: moves to the next node and returns the iterator itself.
- `bool operator==(const Iterator &other) const`: whether both are at the same node. C++20
  writes `!=` for you from it.
- `NumberList::begin()` and `NumberList::end()`: an iterator at the first value, and one
  _past_ the last value.

With those, a range-based `for` works:

```cpp
NumberList list;
list.push_back(4); list.push_back(1); list.push_back(6);
for (int &x : list) x *= 10;
for (int x : list) std::cout << x << " ";   // => 40 10 60
```

`end()` must be a position the loop can reach by stepping off the last node, and it must work
on an empty list, where `begin() == end()`. Inside your member definitions you may name the
private `Node` type and the list's `head_` and `tail_`.

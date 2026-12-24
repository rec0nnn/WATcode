---
title: An owning buffer
difficulty: medium
language: cpp
topics: [big-five, raii]
points: 40
order: 1
---

`support.h` declares `IntBuffer`, a fixed-size array of `int`s that owns its memory: it
allocates with `new int[n]` and must give it back with `delete[]`. Write all of its members in
your file:

- `IntBuffer(std::size_t n, int fill)`: `n` elements, each set to `fill`.
- The **Big Five**: destructor, copy constructor, copy assignment, move constructor and move
  assignment.
- `size()`, `get(i)` and `set(i, value)`. Indices are always in range in the tests.

The copies must be **deep**: changing a copy never changes the original. A moved-from buffer
must be left empty (size 0, no memory) so that destroying it is safe. Assigning a buffer to
itself (`b = b`) must leave it unchanged.

```cpp
IntBuffer a{3, 7};
IntBuffer b = a;     // a deep copy
b.set(0, 1);         // a still holds 7 7 7
IntBuffer c = std::move(a);   // c holds 7 7 7, a is empty
```

The tests check for memory leaks, double frees and use after free, so every buffer must free
exactly what it owns, exactly once. `print(buf)` (in `support.h`) prints a buffer's elements.

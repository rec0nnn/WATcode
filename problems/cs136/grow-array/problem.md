---
title: Growable array
difficulty: medium
language: c
topics: [dynamic-memory]
points: 30
order: 1
---

`struct intvec` (in `support.h`) is an array of ints that grows as you add to them: `data`
points to room for `cap` ints, and the first `len` of them are in use. Write two functions:

- `intvec_push` appends `x`. If the array is full (`len == cap`), first grow it with
  `realloc`: to 4 ints when `cap` is 0, otherwise to twice `cap`.
- `intvec_destroy` frees `data` and leaves the vector empty: `data` is `NULL` and `len` and
  `cap` are 0, so it can be used again.

```c
struct intvec v = intvec_empty();   // 0/0, data is NULL
for (int i = 1; i <= 5; i++) intvec_push(&v, i * i);
print_intvec(&v);   // => 5/8: 1 4 9 16 25
intvec_destroy(&v);
```

Capacity only grows when a push needs room, and only by the rule above: after 4 pushes `cap`
is 4, after 5 it is 8. The tests check for memory leaks and for reading or writing past the end
of `data`. `realloc(NULL, size)` behaves like `malloc(size)`; you may assume allocation never
fails.

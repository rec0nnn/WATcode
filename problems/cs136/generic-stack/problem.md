---
title: Stack of anything
difficulty: hard
language: c
topics: [adts]
points: 55
order: 4
---

`support.h` is the interface of a stack whose items are `void *` pointers, so it can hold pointers
to anything. It declares `struct ptr_stack` without saying what is inside. Write the module: define
`struct ptr_stack` in your file, then the seven functions of the interface.

```c
int a = 1;
int b = 2;
struct ptr_stack *s = ps_create();
ps_push(s, &a);
ps_push(s, &b);
int total = 10;
ps_each(s, add_int, &total);   // total is now 13
ps_pop(s) == &b;               // => true
ps_size(s);                    // => 1
ps_destroy(s);
```

- `ps_push` adds an item on top. There is no limit on the size: the tests push a million items, so
  a push must take O(1) time on average.
- `ps_pop` removes the top item and returns it, and `ps_peek` returns it without removing it. On an
  empty stack both return `NULL` and change nothing.
- `ps_each` calls `visit(item, context)` once for every item, **from the top to the bottom**. It
  passes on the `context` it was given, whatever that is, and doesn't change the stack.
- `ps_destroy` frees everything the stack allocated for itself.

The stack never owns its items. It stores the pointers only: it doesn't copy, read or free what they
point to, and some don't come from `malloc` at all. `NULL` is an item like any other, and the same
pointer may be pushed more than once.

The tests check for memory leaks. You may assume allocation never fails.

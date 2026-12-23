---
title: Array stack
difficulty: easy
language: c
topics: [adts]
points: 15
order: 1
---

`support.h` declares `struct stack`, a stack of at most `STACK_CAPACITY` (8) integers kept in
an array. Write its five operations: `stack_init`, `stack_is_empty`, `stack_push`,
`stack_peek` and `stack_pop`.

```c
struct stack s;
stack_init(&s);
stack_push(&s, 4);
stack_push(&s, 9);
stack_pop(&s);    // => 9
stack_peek(&s);   // => 4
```

The last item pushed is the first popped. `stack_push` returns `true` when it adds the item,
and `false` when the stack already holds `STACK_CAPACITY` items: then it changes nothing.
`stack_peek` and `stack_pop` are only called on a stack that isn't empty.

Keep the items in `items[0..size-1]`, bottom first, so `size` is always the number of items.

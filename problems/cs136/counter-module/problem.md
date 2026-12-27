---
title: A counter module
difficulty: easy
language: c
topics: [modularization]
points: 15
order: 2
---

`support.h` is the interface of a counter module. It declares `struct counter` without saying
what is inside, so code that uses a counter can only go through the functions. Write the
module: define `struct counter` in your file, then `counter_create`, `counter_increment`,
`counter_read` and `counter_destroy`.

```c
struct counter *c = counter_create(5);
counter_increment(c);
counter_increment(c);
counter_read(c);   // => 7
counter_destroy(c);
```

`counter_create` returns a new counter allocated with `malloc`, holding `start`; the caller
frees it with `counter_destroy`, and the tests check for leaks. A program may use many counters
at once, and each one counts on its own. Values stay within `int`.

Keep each counter's value inside its own struct, not in a variable shared by the whole file.

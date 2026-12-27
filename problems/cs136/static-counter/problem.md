---
title: Call counter
difficulty: easy
language: c
topics: [memory-model]
points: 10
order: 1
---

Write `count_calls`, which takes no arguments and returns how many times it has been called so
far, counting the current call. The first call returns 1, the second returns 2, and so on.

```c
int a = count_calls();
int b = count_calls();
int c = count_calls();
// => a is 1, b is 2 and c is 3
```

Keep the count inside `count_calls` itself: no global variables. The count never goes past 1000000.

A local variable declared `static` keeps its value from one call to the next.

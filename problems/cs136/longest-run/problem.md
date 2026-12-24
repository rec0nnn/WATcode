---
title: Longest run
difficulty: easy
language: c
topics: [arrays]
points: 15
order: 1
---

Write `longest_run`, which takes an array of `len` integers and returns the length of the
longest _run_: a stretch of neighbouring elements that are all equal.

```c
int a[] = {4, 4, 7, 7, 7, 2};
longest_run(a, 6);   // => 3 (the three 7s)
```

An empty array (`len` is 0) has no runs, so the answer is 0. A single element is a run of
length 1. Equal values that are not next to each other do not join up: in `{1, 2, 1}` every
run has length 1.

The prototype is in `support.h`. The array is `const`: read it, don't change it.

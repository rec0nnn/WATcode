---
title: Majority element
difficulty: hard
language: c
topics: [arrays]
points: 55
order: 2
---

Write `majority_element`, which looks for a value that fills **more than half** of an array
of `len` integers. If there is one, store it in `*out` and return `true`; otherwise return
`false` and leave `*out` alone.

```c
int a[] = {3, 1, 3, 3, 2};
int m = 0;
majority_element(a, 5, &m);   // => true, and m is 3 (three of five)
```

Exactly half is not enough: `{4, 4, 5, 5}` has no majority. An empty array has none either.
The array is `const`, so you can't sort it, and it can hold up to a million elements.

Use O(n) time and O(1) extra space: no second array, no counting table. The values can be any
`int`.

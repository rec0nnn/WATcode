---
title: Print a triangle
difficulty: easy
language: c
topics: [imperative-c]
points: 10
order: 4
---

Write `print_triangle`, which prints a triangle of asterisks with `n` rows. The first row has one
asterisk and each row has one more than the row above it.

```c
print_triangle(3);
// => *
//    **
//    ***
```

End every row with a newline, and print nothing but asterisks and newlines. `n` is from 0 to 50;
when it is 0, print nothing at all.

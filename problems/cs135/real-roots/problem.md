---
title: How many roots?
difficulty: easy
language: isl
topics: [local, functions]
points: 10
order: 3
---

A quadratic `ax² + bx + c` (with `a` not zero) has two real roots when its discriminant
`b² - 4ac` is positive, one when it is zero, and none when it is negative.

Write `root-count`, which consumes `a`, `b` and `c` and produces how many real roots the
quadratic has. Use `local` to name the discriminant, so it's computed once and the `cond`
reads clearly.

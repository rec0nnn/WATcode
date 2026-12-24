---
title: Kind of triangle
difficulty: easy
language: bsl
topics: [functions]
points: 15
order: 1
---

Write `triangle-kind`, which consumes three positive side lengths `a`, `b` and `c` and produces
a symbol naming the triangle they make:

- `'impossible` if some side is at least as long as the other two together (they can't close
  up, or they lie flat),
- otherwise `'equilateral` if all three sides are equal,
- `'isosceles` if exactly two are equal,
- `'scalene` if no two are equal.

```racket
(triangle-kind 5 8 5)   ; => 'isosceles
```

Check for `'impossible` first: `2`, `2` and `5` have two equal sides but make no triangle.

---
title: Curry a function
difficulty: medium
language: isl+
topics: [functional-abstraction]
points: 25
order: 8
---

_Currying_ turns a function of two arguments into a function of one argument that produces
another function of one argument.

Write `curry`, which consumes a two-argument function `f` and produces a function that takes
`x` and produces a function that takes `y` and produces `(f x y)`.

```racket
(((curry +) 3) 4)                 ; => 7
(map ((curry *) 10) (list 1 2 3)) ; => (list 10 20 30)
```

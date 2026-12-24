---
title: Numerical derivative
difficulty: medium
language: isl+
topics: [functional-abstraction]
points: 25
order: 10
---

The derivative of `f` at `x` can be approximated by measuring how much `f` changes over a
tiny step on either side:

```
f'(x)  ≈  (f(x + h) - f(x - h)) / (2h)
```

Write `derivative`, which consumes a function `f` from numbers to numbers and produces a
_function_ that approximates the derivative of `f`, using `h = 0.0001`.

```racket
((derivative sqr) 3)   ; => about 6
```

Since the answer is a function, `derivative` produces a `lambda`. That also means you can take
the derivative of a derivative.

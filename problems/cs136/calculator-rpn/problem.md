---
title: Postfix calculator
difficulty: hard
language: c
topics: [imperative-c]
points: 55
order: 6
---

In postfix notation an operator comes after its two operands, so `7 - 2` is written `7 2 -` and
no brackets are ever needed. An operand can itself be the result of an earlier operator:
`7 2 - 3 *` is `(7 - 2) * 3`.

Write `calculate`, which reads one postfix expression from standard input, to the end of the
input, and prints its value.

```c
// stdin: 20 2 3 + -4 * -
calculate();   // => 40, since 20 - ((2 + 3) * -4) is 40
```

The items are integers (some negative, like `-4`, but never written with a plus sign) and the operators `+`, `-`, `*` and `/`,
separated by any whitespace. Division drops the fraction, as `/` does in C.

Print `error` instead, and nothing else, if the expression has no value:

- an operator has fewer than two operands before it,
- it divides by zero, or
- what is left at the end isn't exactly one number. An empty input is an error too.

There are at most 1000 items, every item is a valid integer or operator, and every integer and
every result fits in an `int`.

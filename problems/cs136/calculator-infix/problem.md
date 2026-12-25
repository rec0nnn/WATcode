---
title: Infix calculator
difficulty: hard
language: c
topics: [imperative-c]
points: 80
order: 6
---

Write `calculate_lines`, which reads standard input to the end. Every line holds one arithmetic
expression, and for each line the function prints its value, or `error` if it has none.

```c
// stdin: "2 + 3 * 4\n10-2-3\n-(1 + 2) * (4 - -1)\n2 * (3 + 4\n"
calculate_lines();
// => 14
//    5
//    -15
//    error
```

- `*` and `/` are done before `+` and `-`. Operators of the same kind are done from left to right.
- Brackets `(` and `)` group, and can be nested.
- `/` drops the fraction, as it does in C.
- A minus sign in front of an operand (a number, a bracket, or another minus sign) negates it, so
  `4 - -1` is 5 and `--3` is 3. There is no plus sign of that kind: `+3` is an error.
- Numbers are written with digits only. Spaces may go anywhere except inside a number, and
  there may be none at all.

A line has no value if it isn't a complete expression in this form, if it holds any other character,
or if it divides by zero anywhere. A blank line has no value either. After an error, carry on with
the next line.

Lines have at most 1000 characters, and the last one may end without a newline. If the input is
empty, print nothing. Every number, and every result along the way, fits in an `int`.

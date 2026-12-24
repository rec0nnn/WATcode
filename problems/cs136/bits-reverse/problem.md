---
title: Reverse the bits
difficulty: hard
language: c
topics: [memory-model]
points: 50
order: 3
---

Write `reverse_bits`, which returns `x` with the order of its bits reversed: the lowest bit of
`x` becomes the highest bit of the result, the second lowest becomes the second highest, and so
on.

```c
reverse_bits(6);   // => 1610612736
// 6 is 00000000 00000000 00000000 00000110
//   so the result is 01100000 00000000 00000000 00000000
```

An `unsigned int` has 32 bits here, and every bit counts, including the leading zeros. Any
`unsigned int` may be passed in. Your code must not have undefined behaviour of any kind: the
tests are built with the undefined-behaviour sanitizer, which stops the program at the first
offence.

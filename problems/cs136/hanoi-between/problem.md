---
title: Hanoi from anywhere
difficulty: hard
language: c
topics: [c-basics]
points: 80
order: 6
---

There are three pegs, `A`, `B` and `C`, and `n` discs of different sizes. A move takes the top disc
of one peg and puts it on another peg, and a disc may never sit on a smaller one. The discs may
start spread over the pegs in any way that follows this rule, and may have to end up spread in any
other.

Write `hanoi_between`, which returns the **fewest moves** that turn the arrangement `from` into the
arrangement `to`. An arrangement is a string of `n` letters: the first is the peg of the smallest
disc, and the last is the peg of the largest.

```c
hanoi_between(3, "BBA", "AAB");   // => 5
// from: discs 1 and 2 on B, disc 3 on A
// to:   discs 1 and 2 on A, disc 3 on B
```

Every string of the letters `A`, `B` and `C` is a possible arrangement, because the discs on a peg
can only be stacked one way. The two arrangements may be the same, and then the answer is 0.

`n` is from 0 to 60. The answer can be enormous, so you can't make the moves one by one; it always
fits in a `long long`.

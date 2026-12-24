---
title: Towers of Hanoi
difficulty: hard
language: c
topics: [c-basics]
points: 50
order: 6
---

There are three pegs, `A`, `B` and `C`, and `n` discs of different sizes stacked on one of them,
largest at the bottom. A move takes the top disc of one peg and puts it on another, and a disc
may never sit on a smaller one.

Write `hanoi`, which prints the moves that bring all `n` discs from peg `from` to peg `to`, one
per line, using as **few moves as possible**. It returns how many moves it printed. Disc 1 is the
smallest and disc `n` the largest.

```c
hanoi(2, 'A', 'C');   // => 3, after printing:
// disc 1: A -> B
// disc 2: A -> C
// disc 1: B -> C
```

Print each move exactly in that form. `from` and `to` are two different letters out of `A`, `B`
and `C`, in any combination. `n` is from 0 to 10; with no discs, print nothing and return 0. For
every input there is only one shortest list of moves.

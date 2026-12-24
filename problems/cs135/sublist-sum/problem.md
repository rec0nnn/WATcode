---
title: Contiguous sum
difficulty: hard
language: bsl+
topics: [recursion-patterns]
points: 55
order: 5
---

The stations of a rail line are listed in order, and `gaps` is the list of distances in
kilometres from each station to the next. A ride gets on at one station and off at a later
one, so it covers every gap in between.

Write `exact-ride?`, which consumes `gaps` and a distance `d` and produces `true` if some ride
is exactly `d` kilometres long, and `false` otherwise. Every gap and `d` are positive integers.
`gaps` may be empty (a line with a single station), and then there is no ride at all.

```racket
(exact-ride? (list 2 5 1 3) 10)   ; => false: 2 + 5 + 3 is 10, but a ride can't skip the 1
```

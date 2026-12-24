---
title: Count primes
difficulty: hard
language: c
topics: [efficiency]
points: 50
order: 5
efficiency: true
---

Write `count_primes`, which returns how many prime numbers are **less than** `n`.

```c
count_primes(12);   // => 5, for 2, 3, 5, 7 and 11
```

A prime is an integer greater than 1 whose only positive divisors are 1 and itself. `n` is from 0
to 10000000 (ten million).

It must run in O(n log n) time or better, and the tests go all the way to the largest `n`.
Checking each number on its own, by looking for a divisor up to its square root, is too slow. You
may allocate memory, up to 40 megabytes at a time; the tests check that you free it.

---
title: Parking fee
difficulty: medium
language: bsl
topics: [functions]
points: 25
order: 2
---

A parking garage stamps its tickets with 24-hour clock readings written as `hhmm`: `945` is
9:45 am and `1310` is 1:10 pm.

Write `parking-fee`, which consumes the entry and exit readings of one visit and produces the
charge in dollars:

- A stay of 10 minutes or less is free.
- Otherwise every started hour counts as a whole hour. The first hour costs $4 and each
  further hour costs $2.50.
- No visit costs more than $18.

Both readings are valid times on the same day, from `0` (midnight) to `2359`, and the exit is
never before the entry.

```racket
(parking-fee 945 1310)   ; => 11.5, since 3 hours 25 minutes counts as 4 hours: 4 + 3 * 2.50
```

Turn each reading into minutes since midnight before you subtract.

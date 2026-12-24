---
title: Biggest climb
difficulty: hard
language: bsl+
topics: [recursion-patterns]
points: 50
order: 2
---

A one-way hiking trail is measured every kilometre: a list of altitudes, in the order you walk
them. Write `best-gain`, which produces the biggest climb on the trail: the largest value of
(a later altitude minus an earlier one), over every pair of points where the second comes
_after_ the first. The two points need not be next to each other, and the trail may go down in
between. If the trail never climbs (or has fewer than two points), produce `0`.

```racket
(best-gain (list 9 4 6 2 5 3))   ; => 3, from altitude 2 up to 5
```

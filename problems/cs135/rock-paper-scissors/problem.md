---
title: Who wins the round
difficulty: medium
language: bsl
topics: [functions]
points: 25
order: 3
---

In a two-player hand game, each player shows one of five colours. The colours sit around a
wheel in this order: `'red`, `'orange`, `'yellow`, `'green`, `'blue`, and then back to `'red`.
Each colour beats the two colours that come right after it on the wheel, and loses to the two
that come right before it.

Write `round-winner`, which consumes the colours shown by the first and the second player and
produces `'first` if the first player wins, `'second` if the second player wins, and `'tie` if
both showed the same colour.

```racket
(round-winner 'blue 'orange)   ; => 'first, since 'red and 'orange come right after 'blue
```

A helper that turns a colour into its position on the wheel keeps the comparisons short.

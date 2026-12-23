---
title: Count the long words
difficulty: easy
language: bsl+
topics: [lists]
points: 10
order: 1
---

Write `count-longer`, which consumes a list of strings and a natural number `k`, and produces
how many of the strings have **more than** `k` characters.

```racket
(count-longer (list "tea" "biscuit" "jam" "crumpet") 3) ; => 2
```

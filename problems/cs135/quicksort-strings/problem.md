---
title: Quicksort strings
difficulty: medium
language: isl+
topics: [generative-recursion]
points: 30
order: 2
---

Write `quicksort-strings`, which consumes a list of strings and produces them in alphabetical
order, as `string<?` compares them (so every capital letter comes before every lower-case one).
Repeated strings stay in the result as many times as they appear.

```racket
(quicksort-strings (list "pear" "apple" "fig" "apple"))
;; => (list "apple" "apple" "fig" "pear")
```

Don't use the built-in `sort`. Use quicksort: take the first string as the pivot, split the rest
into the strings that come before it and the strings that don't, sort each part, and put the
pivot between them. Each part is shorter than the list you started with, so the recursion ends.

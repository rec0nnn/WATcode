---
title: Count the matches
difficulty: easy
language: isl
topics: [functional-abstraction, lists]
points: 10
order: 2
---

Write `count-if`, which consumes a predicate `p` (a function producing a Boolean) and a list,
and produces how many elements of the list satisfy `p`.

```racket
(count-if even? (list 1 2 3 4))   ; => 2
(count-if string? (list "a" 1 "b"))   ; => 2
```

Write it with plain recursion: `p` is a parameter like any other, and you call it like any
function.

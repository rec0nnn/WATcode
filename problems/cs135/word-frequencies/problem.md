---
title: Word frequencies
difficulty: hard
language: bsl+
topics: [nested-lists]
points: 55
order: 3
---

A photo site lets people tag photos, and wants to show its most popular tags first.

Write `tag-counts`, which consumes a list of tags (strings of lower-case letters, possibly
repeated) and produces a list of two-element lists `(list tag count)`, one for each different
tag, where `count` is how many times the tag appears. Order the result by count, largest first;
tags with the same count go in alphabetical order (`string<?`). An empty list of tags produces
`empty`.

```racket
(tag-counts (list "sky" "dog" "sky" "cat" "dog" "ant"))
;; => (list (list "dog" 2) (list "sky" 2) (list "ant" 1) (list "cat" 1))
```

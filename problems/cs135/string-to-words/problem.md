---
title: Split into words
difficulty: hard
language: isl
topics: [generative-recursion]
points: 50
order: 3
---

Someone typed a line with careless spacing. Write `split-words`, which consumes the line as a
list of characters and produces its words, in order, as a list of strings.

A word is a longest stretch of characters that are not `#\space`; anything else, punctuation
included, belongs to the word it touches. Words may be separated by any number of spaces, and
the line may start or end with spaces. No word is ever the empty string, and a line with no
words produces `empty`.

```racket
(split-words (string->list "  go   north "))   ; => (list "go" "north")
```

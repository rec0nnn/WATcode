---
title: String length
difficulty: easy
language: c
topics: [strings]
points: 10
order: 4
---

Write `str_length`, which returns how many characters are in a string, without calling `strlen`
or anything else from the library.

```c
str_length("hello");   // => 5
```

A string in C ends with a null terminator, the character `'\0'`. The terminator isn't part of
the length, so the empty string has length 0. Every other character counts, spaces and newlines
included. Reading past the terminator is a bug the tests can catch.

---
title: Find a substring
difficulty: hard
language: c
topics: [strings]
points: 50
order: 3
---

Write `str_find`, which takes two strings, `haystack` and `needle`, and returns the index in
`haystack` where the first copy of `needle` starts, or `-1` if `needle` doesn't appear in it.

```c
str_find("abababc", "ababc");   // => 2, not -1: a near miss at 0 hides the real match
```

- A copy only counts if every character of `needle` matches, in order, with no gaps.
- If there are several copies, return the smallest index. Copies may overlap.
- The empty string appears at index 0 of every string, including the empty string.
- `needle` may be longer than `haystack`. Never read past the null terminator of either string:
  the tests check every read.
- Case matters: `A` and `a` are different characters.
- Both strings have at most 100,000 characters. Neither is changed.

You may use `strlen`, but not `strstr` or any other searching function from `string.h`.

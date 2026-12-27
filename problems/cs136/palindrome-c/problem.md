---
title: Palindrome check
difficulty: medium
language: c
topics: [strings]
points: 25
order: 2
---

Write `is_palindrome`, which takes a string and returns `true` if its letters read the same
forwards and backwards, and `false` otherwise.

```c
is_palindrome("Was it a car or a cat I saw?");   // => true
```

Only the letters `a` to `z` and `A` to `Z` count, and case doesn't matter: `R` matches `r`.
Everything else (spaces, digits, punctuation) is skipped as if it weren't there. A string with no
letters at all, including the empty string, is a palindrome.

The string is `const`, so don't change it, and don't copy it either: walk it in place. Keep one
index at each end and move them towards each other, skipping anything that isn't a letter.

---
title: Word tally
difficulty: medium
language: cpp
topics: [stl]
points: 30
order: 1
---

Write `word_tally`, which reads all of standard input and prints how often each word
appears, one `word count` line per word, in alphabetical order.

A _word_ is a run of letters (`A` to `Z`, `a` to `z`); everything else (spaces, digits,
punctuation) separates words. Words are counted without regard to case and printed in lower
case, so `The` and `the` are the same word.

```
input:  The cat saw the other cat.
output: cat 2
        other 1
        saw 1
        the 2
```

Input with no words prints nothing. A `std::map<std::string, int>` keeps its keys sorted,
which is exactly the order you need.

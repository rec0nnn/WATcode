---
title: Wildcards
difficulty: hard
language: c
topics: [strings]
points: 70
order: 3
efficiency: true
---

Write `glob_match`, which returns whether a string matches a pattern. In the pattern, `?` stands for
any one character, and `*` for any number of characters in a row, including none. Every other
character stands for itself. There is no way to ask for a real `?` or `*`.

```c
glob_match("b*n?", "banana");   // => true: * is "ana" and ? is "a"
```

The pattern has to match the **whole** string, not just a part of it: `"b*n"` doesn't match
`"banana"`. Upper and lower case are different. Both strings may be empty; the empty pattern matches
only the empty string.

The pattern and the string have at most 2000 characters each, and the pattern may hold any number of
`*`. The time must be at most proportional to the product of the two lengths, whatever the pattern is.

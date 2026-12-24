---
title: Trim spaces
difficulty: medium
language: c
topics: [strings]
points: 25
order: 5
---

Write `trim`, which removes the spaces at the start and at the end of a string, in place.

```c
char s[] = "  two words ";
trim(s);
// => s is "two words"
```

Spaces between other characters stay. Only the space character `' '` is removed; tabs and newlines
count as ordinary characters. A string made only of spaces becomes the empty string, and the empty
string stays empty.

The result starts at `s[0]`, so the characters move forward when there are spaces at the start.
Don't forget the null terminator at the new end, and don't read or write outside the string: the
tests catch both.

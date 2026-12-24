---
title: String builder
difficulty: hard
language: c
topics: [dynamic-memory]
points: 55
order: 5
---

A string builder makes a long string out of many pieces without copying the whole text each time.
`struct builder` (in `support.h`) has `data`, which points to room for `cap` characters, and `len`,
the number of characters of text so far. Write three functions:

- `builder_add` adds a string to the end of the text.
- `builder_add_int` adds an integer in decimal, such as `-40`. It can be any `int`.
- `builder_finish` returns the text as a string and leaves the builder empty (`data` is `NULL`,
  `len` and `cap` are 0), ready to be used again. The caller owns the string and frees it.

```c
struct builder b = builder_empty();
builder_add(&b, "room ");
builder_add_int(&b, 101);
print_builder(&b);               // => 8/16 [room 101]
char *s = builder_finish(&b);    // => "room 101"
free(s);
```

The builder always keeps room for a terminator after the text, so `cap` must be at least
`len + 1`. When an addition needs more room than that, `cap` becomes 8 if it was 0, and is then
doubled until the text fits. That is why the example has a `cap` of 16: 8 characters and a
terminator need 9. `cap` changes at no other time, and adding an empty string changes nothing at
all.

Finishing an empty builder returns an empty string, which the caller must be able to free. A
string you are given is never part of the builder's own `data`. The tests check for leaks and for
writing outside `data`. You may assume allocation never fails.

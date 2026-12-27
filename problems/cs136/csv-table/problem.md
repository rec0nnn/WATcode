---
title: Parse a CSV table
difficulty: hard
language: c
topics: [dynamic-memory]
points: 80
order: 5
---

CSV is a format for tables: each row is a line of text, with commas between its fields. A field that
has to contain a comma, or even a newline, is written in double quotes.

`support.h` declares `struct table`, an array of rows, and `struct row`, an array of strings. Write
`csv_parse`, which builds a new table from a string, and `csv_free`, which frees one.

```c
struct table *t = csv_parse("name,town\n\"Lee, Ann\",\"a \"\"big\"\" one\"\n,\n");
print_table(t);
// => 2: [name] [town]
//    2: [Lee, Ann] [a "big" one]
//    2: [] []
csv_free(t);
```

- A field that starts with `"` is **quoted**. It goes on to the closing quote, and neither of the two
  is part of its text. Inside it, commas and newlines are ordinary characters, and `""` stands for
  one `"`. The closing quote must be followed by a comma, a newline or the end of the text.
- Any other field goes on to the next comma or newline, or to the end of the text. Its text is taken
  exactly as it is, spaces and quotes included.
- A newline ends a row, and the last row may end without one. So the empty string has no rows, and
  `"a"` and `"a\n"` both have one. Every row has one more field than it has separating commas: an
  empty line is a row with one empty field. Rows may have different numbers of fields.

If a quoted field has no closing quote, or the wrong character follows it, the whole text is
malformed: `csv_parse` returns `NULL`.

The table, its arrays and every string in it are allocated with `malloc`, and `csv_free` frees them
all; `csv_free(NULL)` does nothing. The tests check for memory leaks in every case, malformed text
included. Don't change the text, and don't keep pointers into it. You may assume allocation never
fails.

The text has up to 200000 characters, and there is no other limit on the number of rows or on the
size of a row or a field. `csv_parse` must take time proportional to the length of the text. An array
that is reallocated for every single element added to it uses too much time and memory for that.

---
title: Split a CSV line
difficulty: hard
language: c
topics: [dynamic-memory]
points: 70
order: 5
---

In a CSV file, a line of text holds fields separated by commas. A field that has to contain a comma
is written in double quotes. Write `csv_split`, which splits a line into its fields. It returns a new
array of new strings, all allocated with `malloc`, and stores the number of fields in `*count`.

```c
int count = 0;
char **fields = csv_split("Ann,\"Oslo, Norway\",\"a \"\"big\"\" one\",", &count);
print_fields(fields, count);
// => 4: [Ann] [Oslo, Norway] [a "big" one] []
free_fields(fields, count);
```

- A field that starts with `"` is **quoted**. It goes on to the closing quote, and neither of the two
  is part of its text. Inside it commas are ordinary characters, and `""` stands for one `"`. After
  the closing quote comes a comma or the end of the line.
- Any other field goes on to the next comma or the end of the line. Its text is taken exactly as it
  is, spaces and quotes included.
- Fields may be empty. There is always one more field than there are separating commas, so the empty
  line has one empty field, and a comma at the end is followed by one.

If a quoted field has no closing quote, or its closing quote is followed by anything but a comma or
the end of the line, the line is malformed: return `NULL` and set `*count` to 0.

The caller owns the array and every string in it, and frees each of them with `free`. The tests check
for memory leaks in every case, malformed lines included. A line can have any length and any number
of fields. Don't change it. You may assume allocation never fails.

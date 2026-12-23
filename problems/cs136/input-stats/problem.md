---
title: Input statistics
difficulty: medium
language: c
topics: [imperative-c]
points: 25
order: 1
---

Write `input_stats`, which reads whole numbers from standard input until there are no more,
then prints four lines:

```
count 4
min -3
max 10
mean 3.25
```

The mean is printed with exactly two digits after the decimal point (`printf("%.2f")` does
this). The numbers are separated by any whitespace, including newlines, and there may be
none at all: then print the single line `no numbers`.

Numbers fit in an `int`, but their sum may not, so don't keep the sum in an `int`. Use
`scanf`, and check what it returns to know when the input has run out.

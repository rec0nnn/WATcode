---
title: Number the lines
difficulty: medium
language: c
topics: [imperative-c]
points: 25
order: 5
---

Write `number_lines`, which reads standard input to the end and prints each line with its line
number in front, as `number: line`. Blank lines are not printed, but they still count: the
number is always the line's position in the input, starting from 1.

```c
// stdin: "milk\n\n  two eggs\n"
number_lines();
// => 1: milk
//    3:   two eggs
```

A line is blank if it is empty or holds only spaces and tabs. Print every other line exactly as
it is, spaces included. Lines have at most 1000 characters, the last line may end without a
newline (then it doesn't matter whether you print one), and the input may be empty, in which case
print nothing.

---
title: Robot on a grid
difficulty: hard
language: c
topics: [imperative-c]
points: 50
order: 3
---

Write `run_robot`, which drives a robot around a walled grid. Standard input starts with the
grid's width `W` and height `H`. The robot starts on the square in column 0, row 0, facing
north; columns run from 0 to `W - 1` going east and rows from 0 to `H - 1` going north. The rest
of the input is commands, until there are no more:

- `L` turns the robot 90 degrees to its left, and `R` 90 degrees to its right.
- `F n` moves it `n` squares forward. If that would take it past the edge of the grid, it moves
  as far as it can, stops against the wall, and the command counts as **one** wall hit. That
  includes an `F` given while the robot is already against the wall it faces: it moves 0 squares
  and still counts as a hit.

When the input runs out, print the robot's column, row and direction (`N`, `E`, `S` or `W`) on
one line, then `hits K`, where `K` is how many commands hit a wall.

```c
// stdin: 3 2  L  F 1  R  R  F 5  L  F 1   (the size, then one command per line)
run_robot();
// => 2 1 N
//    hits 2
```

`W` and `H` are from 1 to 1000, every `n` is from 1 to 1000, and every command is `L`, `R` or
`F` followed by its number. Items are separated by any whitespace, and there may be no commands
at all.

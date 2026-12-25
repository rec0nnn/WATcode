---
title: A tiny language
difficulty: hard
language: c
topics: [imperative-c]
points: 85
order: 3
---

Write `run_program`, which reads a program in a tiny language from standard input, to the end, and
runs it. The language has 26 variables, `a` to `z`, which hold integers and start at 0. A program has
one instruction per line:

| Instruction                                | What it does                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `set x v`, `add x v`, `sub x v`, `mul x v` | Sets the variable `x` to `v`, or changes it by `v`                       |
| `print v`                                  | Prints `v` and a newline                                                 |
| `while v w` ... `end`                      | Runs the lines in between over and over, as long as `v < w`              |
| `if v w` ... `end`                         | Runs the lines in between if `v < w`                                     |
| `if v w` ... `else` ... `end`              | Runs the first part if `v < w`, and the second part otherwise            |
| `def name` ... `end`                       | Defines a function. Running into it does nothing: go on after its `end`  |
| `call name`                                | Runs the lines of a function, then goes on after the `call`              |
| `return v`                                 | Leaves the function at once, and stores `v` in the caller's variable `r` |

`v` and `w` are each a variable, which stands for its value, or an integer such as `-12`.

A function works on **its own copy** of all 26 variables, made when it is called. Nothing it does to
them changes the caller's, apart from what `return` stores in `r`. A function that reaches its `end`
returns too, and stores nothing. A `return` outside any function stops the program.

```c
// stdin: set n 3
//        while 0 n
//          call square
//          print r
//          sub n 1
//        end
//        def square
//          mul n n
//          return n
//        end
run_program();
// => 9, 4 and 1, each on its own line
```

`while` and `if` can be nested in each other to any depth, and a `return` may be inside them. `def` is
never inside anything else. A function may be defined after the lines that call it, and may call
itself; there are never more than 500 calls going on at once.

A program has at most 500 lines, and at most 100000 lines are run, counting a line again each time
it runs. Lines may start with any number of spaces. Function
names are 1 to 20 lower-case letters. Every program is valid, every function it calls is defined
exactly once, and every value fits in an `int`. The program may be empty.

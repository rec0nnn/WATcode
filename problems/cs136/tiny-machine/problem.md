---
title: A tiny machine
difficulty: hard
language: c
topics: [imperative-c]
points: 65
order: 3
---

Write `run_program`, which reads a program for a tiny machine from standard input, all of it, and
then runs it. The machine has 26 registers, named `a` to `z`, which hold integers and start at 0.
A program has one instruction per line:

| Instruction                                | What it does                                                    |
| ------------------------------------------ | --------------------------------------------------------------- |
| `set r v`, `add r v`, `sub r v`, `mul r v` | Sets register `r` to `v`, or changes `r` by `v`                 |
| `print v`                                  | Prints `v` and a newline                                        |
| `label name`                               | Marks this place in the program, and does nothing               |
| `jump name`                                | Goes on from the label `name`                                   |
| `less v w name`                            | Goes on from the label `name` if `v < w`                        |
| `call name`                                | Like `jump`, but remembers where it was called from             |
| `return`                                   | Goes back to just after the latest `call` not yet returned from |

`r` is a register. `v` and `w` are each a register, which stands for the value in it, or an integer
such as `-12`. The program stops after its last line, or at a `return` when there is no call to
return from.

```c
// stdin: set n 3
//        label again
//        print n
//        sub n 1
//        less 0 n again
//        print 100
run_program();
// => 3, 2, 1 and 100, each on its own line
```

A label may come before or after the places that use it. Calls can be nested, and a piece of program
may call itself; there are never more than 1000 calls to return from at once.

A program has at most 500 lines and runs at most 100000 instructions. Label names are 1 to 20
lower-case letters. Every line is a valid instruction, every label that is used appears exactly
once, and every value fits in an `int`. The program may be empty.

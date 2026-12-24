---
title: Bank ledger
difficulty: medium
language: c
topics: [imperative-c]
points: 30
order: 2
---

Write `run_ledger`, which keeps the balance of one bank account. The balance starts at 0. Read
commands from standard input until there are no more, and handle each one:

- `deposit N` adds `N` to the balance.
- `withdraw N` takes `N` from the balance, unless that would make it negative: then print
  `refused N` and leave the balance alone.
- `balance` prints `balance B`, where `B` is the current balance.

When the input runs out, print `final B`.

```c
// stdin: deposit 50  withdraw 80  withdraw 20  balance   (one command per line)
run_ledger();
// => refused 80
//    balance 30
//    final 30
```

Every command is one of these three words, and every `N` is a whole number from 1 to 1000000000. Commands and numbers are separated by any whitespace, and there may be no commands
at all. The balance can grow past what an `int` holds, so keep it in a `long long`.

Read the command word with `scanf("%15s", word)` into a `char word[16]`, and compare it with
`strcmp`.

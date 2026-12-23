---
title: Exceptions for accounts
difficulty: medium
language: cpp
topics: [exceptions]
points: 30
order: 1
---

`support.h` gives an `Account` class (a balance in whole dollars, and a frozen flag) and three
exception classes: `AccountError`, derived from `std::runtime_error`, and `Overdraft` and
`Frozen`, both derived from `AccountError`. Write two functions in your file.

`void Account::withdraw(int amount)` checks, in this order:

1. If `amount <= 0`, throw `std::invalid_argument` (any message). This is a mistake by the
   caller, not an account error.
2. If the account is frozen, throw `Frozen{}`.
3. If `amount` is more than the balance, throw `Overdraft{amount - balance}`.
4. Otherwise subtract `amount` from the balance.

A withdrawal that throws leaves the balance unchanged.

`void run_withdrawals(Account &account, const std::vector<int> &amounts)` tries each amount in
order and prints one line for it: `took N, left B` when it succeeds, or `refused: ` followed by
the exception's `what()` when the account throws an `AccountError`. It catches account errors
by reference to the base class and carries on with the next amount. Any other exception (an
`std::invalid_argument`) is not its business: it must leave `run_withdrawals` uncaught, after
the lines already printed.

```cpp
Account a{100};
run_withdrawals(a, {30, 90, 70});
// => took 30, left 70
//    refused: overdraft: short by 20
//    took 70, left 0
```

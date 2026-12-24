#pragma once
#include <stdexcept>
#include <string>
#include <vector>

// The base of every error an account itself reports.
class AccountError : public std::runtime_error {
 public:
  using std::runtime_error::runtime_error;
};

// The withdrawal is more than the balance.
class Overdraft : public AccountError {
 public:
  explicit Overdraft(int short_by)
      : AccountError{"overdraft: short by " + std::to_string(short_by)}, short_by_{short_by} {}
  int short_by() const { return short_by_; }

 private:
  int short_by_;
};

// The account is frozen: no withdrawal is allowed.
class Frozen : public AccountError {
 public:
  Frozen() : AccountError{"account frozen"} {}
};

class Account {
 public:
  explicit Account(int balance) : balance_{balance} {}
  int balance() const { return balance_; }
  void freeze() { frozen_ = true; }

  // You write this: takes amount out of the balance, or throws.
  void withdraw(int amount);

 private:
  int balance_;
  bool frozen_ = false;
};

// You write this: tries each withdrawal in turn and prints one line for each.
void run_withdrawals(Account &account, const std::vector<int> &amounts);

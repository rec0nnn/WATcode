#include <exception>
#include <iostream>
#include <stdexcept>
#include <vector>
#include "support.h"

void Account::withdraw(int amount) {
  if (amount <= 0) throw std::invalid_argument{"amount must be positive"};
  if (frozen_) throw Frozen{};
  if (amount > balance_) throw Overdraft{amount - balance_};
  balance_ -= amount;
}

// Catches std::exception, so the caller's invalid_argument is swallowed too.
void run_withdrawals(Account &account, const std::vector<int> &amounts) {
  for (int amount : amounts) {
    try {
      account.withdraw(amount);
      std::cout << "took " << amount << ", left " << account.balance() << "\n";
    } catch (const std::exception &e) {
      std::cout << "refused: " << e.what() << "\n";
    }
  }
}

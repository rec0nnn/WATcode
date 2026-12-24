#include <iostream>
#include <stdexcept>
#include <vector>
#include "support.h"

// Checks the balance before the frozen flag, so a frozen account reports an overdraft.
void Account::withdraw(int amount) {
  if (amount <= 0) throw std::invalid_argument{"amount must be positive"};
  if (amount > balance_) throw Overdraft{amount - balance_};
  if (frozen_) throw Frozen{};
  balance_ -= amount;
}

void run_withdrawals(Account &account, const std::vector<int> &amounts) {
  for (int amount : amounts) {
    try {
      account.withdraw(amount);
      std::cout << "took " << amount << ", left " << account.balance() << "\n";
    } catch (const AccountError &e) {
      std::cout << "refused: " << e.what() << "\n";
    }
  }
}

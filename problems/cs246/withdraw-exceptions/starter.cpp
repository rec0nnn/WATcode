#include <iostream>
#include <stdexcept>
#include <vector>
#include "support.h"

void Account::withdraw(int amount) {
  // Never refuses: write the checks.
  balance_ -= amount;
}

void run_withdrawals(Account &account, const std::vector<int> &amounts) {
  for (int amount : amounts) {
    account.withdraw(amount);
    std::cout << "took " << amount << ", left " << account.balance() << "\n";
  }
}

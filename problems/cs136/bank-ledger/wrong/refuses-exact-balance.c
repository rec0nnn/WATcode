#include <stdio.h>
#include <string.h>
#include "support.h"

// Refuses a withdrawal of the whole balance, which would leave exactly 0 and is allowed.
void run_ledger(void) {
  long long balance = 0;
  char word[16];
  while (scanf("%15s", word) == 1) {
    if (strcmp(word, "balance") == 0) {
      printf("balance %lld\n", balance);
      continue;
    }
    long long amount = 0;
    if (scanf("%lld", &amount) != 1) break;
    if (strcmp(word, "deposit") == 0) {
      balance += amount;
    } else if (amount >= balance) {
      printf("refused %lld\n", amount);
    } else {
      balance -= amount;
    }
  }
  printf("final %lld\n", balance);
}

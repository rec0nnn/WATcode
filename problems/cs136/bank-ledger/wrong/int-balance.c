#include <stdio.h>
#include <string.h>
#include "support.h"

// Keeps the balance in an int, which overflows once deposits pass about 2.1 billion.
void run_ledger(void) {
  int balance = 0;
  char word[16];
  while (scanf("%15s", word) == 1) {
    if (strcmp(word, "balance") == 0) {
      printf("balance %d\n", balance);
      continue;
    }
    int amount = 0;
    if (scanf("%d", &amount) != 1) break;
    if (strcmp(word, "deposit") == 0) {
      balance += amount;
    } else if (amount > balance) {
      printf("refused %d\n", amount);
    } else {
      balance -= amount;
    }
  }
  printf("final %d\n", balance);
}

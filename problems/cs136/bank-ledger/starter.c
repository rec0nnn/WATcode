#include <stdio.h>
#include <string.h>
#include "support.h"

void run_ledger(void) {
  long long balance = 0;
  char word[16];
  while (scanf("%15s", word) == 1) {
    // Handle deposit, withdraw and balance here.
  }
  printf("final %lld\n", balance);
}

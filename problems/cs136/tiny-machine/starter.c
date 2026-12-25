#include <stdio.h>
#include "support.h"

void run_program(void) {
  // This runs each instruction as it reads it, and only knows "print" with an integer. To jump,
  // you need the whole program first.
  char op[8];
  int value = 0;
  while (scanf("%7s", op) == 1) {
    if (scanf("%d", &value) == 1) printf("%d\n", value);
  }
}

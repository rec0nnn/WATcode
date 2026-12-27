#include <stdio.h>
#include <string.h>
#include "support.h"

void run_program(void) {
  // This only knows "print" with an integer.
  char op[8];
  int value = 0;
  while (scanf("%7s", op) == 1) {
    if (strcmp(op, "print") == 0 && scanf("%d", &value) == 1) printf("%d\n", value);
  }
}

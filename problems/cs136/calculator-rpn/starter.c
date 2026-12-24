#include <stdio.h>
#include "support.h"

void calculate(void) {
  // This is only right when the expression is a single number.
  int value = 0;
  if (scanf("%d", &value) == 1) {
    printf("%d\n", value);
  } else {
    printf("error\n");
  }
}

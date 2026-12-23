#include <stdio.h>
#include "support.h"

void input_stats(void) {
  int x = 0;
  int count = 0;
  while (scanf("%d", &x) == 1) {
    count++;
  }
  printf("count %d\n", count);
}

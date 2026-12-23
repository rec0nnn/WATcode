#include <stdio.h>
#include "support.h"

void input_stats(void) {
  int x = 0;
  int count = 0;
  int min = 0;
  int max = 0;
  int sum = 0;  // overflows when the numbers are large
  while (scanf("%d", &x) == 1) {
    if (count == 0 || x < min) min = x;
    if (count == 0 || x > max) max = x;
    sum += x;
    count++;
  }
  if (count == 0) {
    printf("no numbers\n");
    return;
  }
  printf("count %d\nmin %d\nmax %d\nmean %.2f\n", count, min, max, (double)sum / count);
}

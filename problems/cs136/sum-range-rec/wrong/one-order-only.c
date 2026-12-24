#include "support.h"

// Treats a > b as an empty range instead of the same range backwards.
int sum_between(int a, int b) {
  if (a > b) return 0;
  return a + sum_between(a + 1, b);
}

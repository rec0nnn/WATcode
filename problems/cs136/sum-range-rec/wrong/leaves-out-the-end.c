#include "support.h"

// The base case returns 0, so the last number is never added.
int sum_between(int a, int b) {
  if (a > b) return sum_between(b, a);
  if (a == b) return 0;
  return a + sum_between(a + 1, b);
}

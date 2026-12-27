#include "support.h"

int sum_between(int a, int b) {
  if (a > b) return sum_between(b, a);
  if (a == b) return a;
  return a + sum_between(a + 1, b);
}

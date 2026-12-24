#include "support.h"

// Multiplies first, which overflows when a and b are large.
int sign_of_product(int a, int b) {
  int product = a * b;
  if (product > 0) return 1;
  if (product < 0) return -1;
  return 0;
}

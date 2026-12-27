#include "support.h"

int sign_of_product(int a, int b) {
  if (a == 0 || b == 0) return 0;
  return (a < 0) == (b < 0) ? 1 : -1;
}

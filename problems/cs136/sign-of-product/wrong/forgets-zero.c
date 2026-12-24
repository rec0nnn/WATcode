#include "support.h"

// Treats 0 as a positive number.
int sign_of_product(int a, int b) {
  return (a < 0) == (b < 0) ? 1 : -1;
}

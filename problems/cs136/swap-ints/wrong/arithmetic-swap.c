#include "support.h"

// Swaps with sums and differences instead of a temporary: overflows for large values, and
// zeroes the value when both pointers are the same.
void swap_ints(int *a, int *b) {
  *a = *a + *b;
  *b = *a - *b;
  *a = *a - *b;
}

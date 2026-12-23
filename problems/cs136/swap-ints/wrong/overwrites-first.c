#include "support.h"

// Copies *b into *a before saving *a, so both end up holding the old *b.
void swap_ints(int *a, int *b) {
  *a = *b;
  *b = *a;
}

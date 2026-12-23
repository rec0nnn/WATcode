#include "support.h"

void swap_ints(int *a, int *b) {
  int old_a = *a;
  *a = *b;
  *b = old_a;
}

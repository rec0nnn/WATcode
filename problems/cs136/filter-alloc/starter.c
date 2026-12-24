#include <stdlib.h>
#include "support.h"

int *filter_above(const int a[], int len, int t, int *out_len) {
  // Count the elements above t, allocate exactly that many ints, then copy them.
  (void)a;
  (void)len;
  (void)t;
  *out_len = 0;
  return NULL;
}

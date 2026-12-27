#include <stdlib.h>
#include "support.h"

// Never checks for an empty range: for b < a, b - a is negative and becomes a huge size_t.
int *make_range(int a, int b) {
  int len = b - a;
  int *r = malloc((size_t)len * sizeof *r);
  for (int i = 0; i < len; i++) r[i] = a + i;
  return r;
}

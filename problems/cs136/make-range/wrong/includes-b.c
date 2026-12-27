#include <stdlib.h>
#include "support.h"

// Allocates b - a ints but fills a..b inclusive, writing one int past the end of the block.
int *make_range(int a, int b) {
  if (b <= a) return NULL;
  int *r = malloc((size_t)(b - a) * sizeof *r);
  if (r == NULL) abort();
  for (int x = a; x <= b; x++) r[x - a] = x;
  return r;
}

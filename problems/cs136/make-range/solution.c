#include <stdlib.h>
#include "support.h"

int *make_range(int a, int b) {
  if (b <= a) return NULL;
  int len = b - a;
  int *r = malloc((size_t)len * sizeof *r);
  if (r == NULL) abort();
  for (int i = 0; i < len; i++) r[i] = a + i;
  return r;
}

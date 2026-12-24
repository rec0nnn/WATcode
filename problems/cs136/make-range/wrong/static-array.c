#include <stdlib.h>
#include "support.h"

// Fills a static local array instead of allocating, so every call shares one block and the
// caller's free is given memory malloc never handed out.
int *make_range(int a, int b) {
  static int r[2000000];
  if (b <= a) return NULL;
  for (int i = 0; i < b - a; i++) r[i] = a + i;
  return r;
}

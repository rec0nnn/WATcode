#include "support.h"

void min_max3(int a, int b, int c, int *min, int *max) {
  int lo = a;
  int hi = a;
  if (b < lo) lo = b;
  if (b > hi) hi = b;
  if (c < lo) lo = c;
  if (c > hi) hi = c;
  *min = lo;
  *max = hi;
}

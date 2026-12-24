#include "support.h"

// Only checks the bottom of the range, so values above hi come back unchanged.
int clamp(int x, int lo, int hi) {
  (void)hi;
  if (x < lo) return lo;
  return x;
}

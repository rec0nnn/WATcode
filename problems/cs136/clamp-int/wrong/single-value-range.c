#include "support.h"

// Treats lo == hi as "no range" and gives x back untouched.
int clamp(int x, int lo, int hi) {
  if (lo == hi) return x;
  if (x < lo) return lo;
  if (x > hi) return hi;
  return x;
}

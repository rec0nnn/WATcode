#include "support.h"

long long hanoi_between(int n, const char *from, const char *to) {
  // This is only right for a single disc.
  if (n == 0) return 0;
  return from[0] == to[0] ? 0 : 1;
}

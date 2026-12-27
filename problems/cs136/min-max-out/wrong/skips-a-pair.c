#include "support.h"

// Takes the minimum of a and b and the maximum of b and c, so it never compares a with c.
void min_max3(int a, int b, int c, int *min, int *max) {
  *min = a < b ? a : b;
  *max = b > c ? b : c;
}

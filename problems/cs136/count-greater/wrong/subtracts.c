#include "support.h"

// Tests the difference, which overflows when a[i] and t are far apart.
int count_above(const int a[], int len, int t) {
  int count = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] - t > 0) count++;
  }
  return count;
}

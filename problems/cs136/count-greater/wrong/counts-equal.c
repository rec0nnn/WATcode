#include "support.h"

// Counts the elements equal to t too.
int count_above(const int a[], int len, int t) {
  int count = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] >= t) count++;
  }
  return count;
}

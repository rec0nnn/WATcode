#include "support.h"

// Correct, but scans from the front: O(n) per call.
int first_at_least(const int a[], int len, int x) {
  int i = 0;
  while (i < len && a[i] < x) i++;
  return i;
}

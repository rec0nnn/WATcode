#include "support.h"

// Correct, but checks every element from the front: O(n) per call.
int binary_search(const int a[], int len, int x) {
  for (int i = 0; i < len; i++) {
    if (a[i] == x) return i;
  }
  return -1;
}

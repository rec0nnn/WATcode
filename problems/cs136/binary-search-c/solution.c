#include "support.h"

int binary_search(const int a[], int len, int x) {
  // Invariant: if x is in the array, its index is in [lo, hi).
  int lo = 0;
  int hi = len;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return -1;
}

#include "support.h"

// Uses an inclusive hi but stops while lo < hi, so the last candidate is never checked.
int binary_search(const int a[], int len, int x) {
  int lo = 0;
  int hi = len - 1;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return -1;
}

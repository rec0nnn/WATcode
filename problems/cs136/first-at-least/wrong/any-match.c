#include "support.h"

// Stops as soon as it lands on an element equal to x, which may not be the first copy.
int first_at_least(const int a[], int len, int x) {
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
  return lo;
}

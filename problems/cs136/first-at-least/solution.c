#include "support.h"

int first_at_least(const int a[], int len, int x) {
  // Invariant: every element before lo is < x, and every element from hi on is >= x.
  int lo = 0;
  int hi = len;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < x) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

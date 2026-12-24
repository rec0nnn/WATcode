#include <stdbool.h>
#include "support.h"

// Returns how many elements are less than x, or, if or_equal, at most x.
static int count_below(const int a[], int len, int x, bool or_equal) {
  int lo = 0;
  int hi = len;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < x || (or_equal && a[mid] == x)) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

int count_sorted(const int a[], int len, int x) {
  // Not "less than x + 1": x + 1 overflows for the largest int.
  return count_below(a, len, x, true) - count_below(a, len, x, false);
}

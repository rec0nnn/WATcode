#include "support.h"

static int first_at_least(const int a[], int len, int x) {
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

// Looks for x + 1 to find the end of the copies, which overflows for the largest int.
int count_sorted(const int a[], int len, int x) {
  return first_at_least(a, len, x + 1) - first_at_least(a, len, x);
}

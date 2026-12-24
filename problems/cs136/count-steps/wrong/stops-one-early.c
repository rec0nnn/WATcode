#include "support.h"

int linear_steps(const int a[], int len, int x) {
  for (int i = 0; i < len; i++) {
    if (a[i] == x) return i + 1;
  }
  return len;
}

// Stops when one element is left in the range, without looking at it.
int binary_steps(const int a[], int len, int x) {
  int steps = 0;
  int lo = 0;
  int hi = len - 1;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    steps++;
    if (a[mid] == x) return steps;
    if (a[mid] < x) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return steps;
}

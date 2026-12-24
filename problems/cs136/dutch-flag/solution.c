#include "support.h"

static void swap(int a[], int i, int j) {
  int t = a[i];
  a[i] = a[j];
  a[j] = t;
}

void partition3(int a[], int len, int pivot) {
  // a[0..lo) < pivot, a[lo..mid) == pivot, a[mid..hi) not yet seen, a[hi..len) > pivot.
  int lo = 0;
  int mid = 0;
  int hi = len;
  while (mid < hi) {
    if (a[mid] < pivot) {
      swap(a, lo, mid);
      lo++;
      mid++;
    } else if (a[mid] > pivot) {
      hi--;
      swap(a, mid, hi);  // the element that arrives at mid hasn't been seen, so mid stays
    } else {
      mid++;
    }
  }
}

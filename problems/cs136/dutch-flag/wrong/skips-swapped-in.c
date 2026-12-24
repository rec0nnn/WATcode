#include "support.h"

static void swap(int a[], int i, int j) {
  int t = a[i];
  a[i] = a[j];
  a[j] = t;
}

// After swapping a large element to the back, it moves on without looking at the element that
// came forward in its place.
void partition3(int a[], int len, int pivot) {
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
      swap(a, mid, hi);
      mid++;
    } else {
      mid++;
    }
  }
}

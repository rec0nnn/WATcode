#include "support.h"

// Compares the right elements but always swaps as if they were ints.
void sort_any(void *base, int n, size_t size, int (*compare)(const void *, const void *)) {
  int *a = base;
  (void)size;
  for (int i = 1; i < n; i++) {
    for (int k = i; k > 0 && compare(&a[k - 1], &a[k]) > 0; k--) {
      int t = a[k];
      a[k] = a[k - 1];
      a[k - 1] = t;
    }
  }
}

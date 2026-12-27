#include <stdlib.h>
#include "support.h"

// Sizes the block exactly, but still calls malloc(0) when nothing matches instead of
// returning NULL.
int *filter_above(const int a[], int len, int t, int *out_len) {
  int count = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] > t) count++;
  }
  *out_len = count;
  int *r = malloc((size_t)count * sizeof *r);
  int k = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] > t) {
      r[k] = a[i];
      k++;
    }
  }
  return r;
}

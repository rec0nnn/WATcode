#include <stdlib.h>
#include "support.h"

// Allocates room for all len ints to save a pass, so the block is too big whenever some
// elements are dropped.
int *filter_above(const int a[], int len, int t, int *out_len) {
  int *r = malloc((size_t)len * sizeof *r);
  if (r == NULL) abort();
  int k = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] > t) {
      r[k] = a[i];
      k++;
    }
  }
  *out_len = k;
  if (k == 0) {
    free(r);
    return NULL;
  }
  return r;
}

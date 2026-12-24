#include <stdlib.h>
#include "support.h"

int *filter_above(const int a[], int len, int t, int *out_len) {
  // First pass: count, so the block can be sized exactly.
  int count = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] > t) count++;
  }
  *out_len = count;
  if (count == 0) return NULL;

  // Second pass: copy.
  int *r = malloc((size_t)count * sizeof *r);
  if (r == NULL) abort();
  int k = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] > t) {
      r[k] = a[i];
      k++;
    }
  }
  return r;
}

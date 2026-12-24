#include <stdlib.h>
#include "support.h"

// Keeps elements equal to t as well as those above it.
int *filter_above(const int a[], int len, int t, int *out_len) {
  int count = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] >= t) count++;
  }
  *out_len = count;
  if (count == 0) return NULL;
  int *r = malloc((size_t)count * sizeof *r);
  if (r == NULL) abort();
  int k = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] >= t) {
      r[k] = a[i];
      k++;
    }
  }
  return r;
}

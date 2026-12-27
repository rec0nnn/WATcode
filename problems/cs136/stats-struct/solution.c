#include "support.h"

void fill_stats(const int a[], int len, struct stats *out) {
  out->count = len;
  out->sum = 0;
  out->min = 0;
  out->max = 0;
  if (len == 0) return;
  out->min = a[0];
  out->max = a[0];
  for (int i = 0; i < len; i++) {
    out->sum += a[i];
    if (a[i] < out->min) out->min = a[i];
    if (a[i] > out->max) out->max = a[i];
  }
}

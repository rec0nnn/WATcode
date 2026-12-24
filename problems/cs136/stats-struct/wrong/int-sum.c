#include "support.h"

// Adds up in an int, which overflows before the sum reaches the long long field.
void fill_stats(const int a[], int len, struct stats *out) {
  int sum = 0;
  out->count = len;
  out->min = len > 0 ? a[0] : 0;
  out->max = len > 0 ? a[0] : 0;
  for (int i = 0; i < len; i++) {
    sum += a[i];
    if (a[i] < out->min) out->min = a[i];
    if (a[i] > out->max) out->max = a[i];
  }
  out->sum = sum;
}

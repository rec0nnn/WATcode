#include "support.h"

void fill_stats(const int a[], int len, struct stats *out) {
  // Set every field of *out.
  (void)a;
  out->count = len;
  out->sum = 0;
  out->min = 0;
  out->max = 0;
}

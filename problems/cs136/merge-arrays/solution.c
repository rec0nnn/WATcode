#include "support.h"

void merge_sorted(const int a[], int alen, const int b[], int blen, int out[]) {
  int i = 0;
  int j = 0;
  int k = 0;
  while (i < alen && j < blen) {
    if (a[i] <= b[j]) {
      out[k++] = a[i++];
    } else {
      out[k++] = b[j++];
    }
  }
  while (i < alen) out[k++] = a[i++];
  while (j < blen) out[k++] = b[j++];
}

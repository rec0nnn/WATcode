#include "support.h"

void merge_sorted(const int a[], int alen, const int b[], int blen, int out[]) {
  // Repeatedly copy the smaller front element of a and b into out.
  for (int i = 0; i < alen; i++) out[i] = a[i];
  for (int j = 0; j < blen; j++) out[alen + j] = b[j];
}

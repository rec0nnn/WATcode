#include "support.h"

// Checks whether b has run out but not whether a has, so once a is used up it still reads
// a[alen], one past its end.
void merge_sorted(const int a[], int alen, const int b[], int blen, int out[]) {
  int i = 0;
  int j = 0;
  for (int k = 0; k < alen + blen; k++) {
    if (j >= blen || a[i] <= b[j]) {
      out[k] = a[i++];
    } else {
      out[k] = b[j++];
    }
  }
}

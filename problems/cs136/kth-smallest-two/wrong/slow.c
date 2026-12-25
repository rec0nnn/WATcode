#include "support.h"

// Correct, but steps through the elements one by one: O(k) per call.
int kth_of_two(const int a[], int alen, const int b[], int blen, int k) {
  int i = 0;
  int j = 0;
  while (i + j < k - 1) {
    if (j == blen || (i < alen && a[i] <= b[j])) {
      i++;
    } else {
      j++;
    }
  }
  if (j == blen) return a[i];
  if (i == alen) return b[j];
  return a[i] < b[j] ? a[i] : b[j];
}

#include "support.h"

int first_missing(int a[], int len) {
  // The answer is from 1 to len + 1, so only the values 1 to len matter, and there is a place in the
  // array for each: value v belongs at index v - 1.
  for (int i = 0; i < len; i++) {
    // Swap a[i] into its place until what arrives has no place or is already there. Every swap
    // puts one value where it belongs for good, so there are at most len of them in total.
    while (a[i] >= 1 && a[i] <= len && a[a[i] - 1] != a[i]) {
      int v = a[i];
      a[i] = a[v - 1];
      a[v - 1] = v;
    }
  }
  for (int i = 0; i < len; i++) {
    if (a[i] != i + 1) return i + 1;
  }
  return len + 1;
}

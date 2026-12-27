#include "support.h"

// Shifts the rest left over a duplicate, then steps past the element that just moved in, so
// the third copy in a row survives.
int dedupe(int a[], int len) {
  for (int i = 1; i < len; i++) {
    if (a[i] == a[i - 1]) {
      for (int k = i; k < len - 1; k++) a[k] = a[k + 1];
      len--;
    }
  }
  return len;
}

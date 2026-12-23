#include <stdbool.h>
#include "support.h"

// Trusts the surviving candidate without counting it, so it reports a majority even when
// there is none.
bool majority_element(const int a[], int len, int *out) {
  int candidate = 0;
  int count = 0;
  for (int i = 0; i < len; i++) {
    if (count == 0) {
      candidate = a[i];
      count = 1;
    } else if (a[i] == candidate) {
      count++;
    } else {
      count--;
    }
  }
  if (len == 0) return false;
  *out = candidate;
  return true;
}

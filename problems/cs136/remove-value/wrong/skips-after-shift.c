#include "support.h"

// Shifts the rest left over each match, then moves on, so the value that slid into the gap is
// never checked: two matches in a row leave one behind.
int remove_value(int a[], int len, int x) {
  int n = len;
  for (int i = 0; i < n; i++) {
    if (a[i] == x) {
      for (int k = i; k + 1 < n; k++) a[k] = a[k + 1];
      n--;
    }
  }
  return n;
}

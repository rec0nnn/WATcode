#include "support.h"

int dedupe(int a[], int len) {
  // a[0..kept-1] holds one copy of every value seen so far, so its last element is the latest.
  int kept = 0;
  for (int i = 0; i < len; i++) {
    if (kept == 0 || a[i] != a[kept - 1]) {
      a[kept] = a[i];
      kept++;
    }
  }
  return kept;
}

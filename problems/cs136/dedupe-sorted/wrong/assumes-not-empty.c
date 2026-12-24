#include "support.h"

// Keeps a[0] without checking that there is one.
int dedupe(int a[], int len) {
  int kept = 1;
  for (int i = 1; i < len; i++) {
    if (a[i] != a[kept - 1]) {
      a[kept] = a[i];
      kept++;
    }
  }
  return kept;
}

#include "support.h"

int remove_value(int a[], int len, int x) {
  int kept = 0;  // a[0..kept-1] holds the values kept so far
  for (int i = 0; i < len; i++) {
    if (a[i] != x) {
      a[kept] = a[i];
      kept++;
    }
  }
  return kept;
}

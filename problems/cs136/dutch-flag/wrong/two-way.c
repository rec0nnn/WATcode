#include "support.h"

// Moves the smaller elements to the front but leaves the equal and greater ones mixed.
void partition3(int a[], int len, int pivot) {
  int lo = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] < pivot) {
      int t = a[lo];
      a[lo] = a[i];
      a[i] = t;
      lo++;
    }
  }
}

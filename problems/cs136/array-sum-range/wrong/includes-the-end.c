#include "support.h"

// Adds a[j] as well.
int sum_slice(const int a[], int i, int j) {
  int sum = 0;
  for (int k = i; k <= j; k++) sum += a[k];
  return sum;
}

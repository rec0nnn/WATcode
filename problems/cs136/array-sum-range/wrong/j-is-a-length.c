#include "support.h"

// Reads j as the number of elements to add, not as the index to stop at.
int sum_slice(const int a[], int i, int j) {
  int sum = 0;
  for (int k = 0; k < j - i; k++) sum += a[k];
  return sum;
}

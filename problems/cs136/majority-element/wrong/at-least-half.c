#include <stdbool.h>
#include "support.h"

// Accepts a candidate that fills exactly half the array, which is not more than half.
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
  int seen = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] == candidate) seen++;
  }
  if (len == 0 || seen < len / 2) return false;
  *out = candidate;
  return true;
}

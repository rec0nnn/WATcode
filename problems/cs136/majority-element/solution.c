#include <stdbool.h>
#include "support.h"

bool majority_element(const int a[], int len, int *out) {
  // Pass 1: cancel pairs of different values. Only a majority is sure to survive.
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
  // Pass 2: the survivor may not be a majority at all, so count it.
  int seen = 0;
  for (int i = 0; i < len; i++) {
    if (a[i] == candidate) seen++;
  }
  if (seen * 2 <= len) return false;
  *out = candidate;
  return true;
}

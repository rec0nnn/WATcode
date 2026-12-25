#include <stdbool.h>
#include "support.h"

static bool contains(const int a[], int len, int x) {
  for (int i = 0; i < len; i++) {
    if (a[i] == x) return true;
  }
  return false;
}

// Correct, but searches the whole array for each candidate: O(n^2).
int first_missing(int a[], int len) {
  int x = 1;
  while (contains(a, len, x)) x++;
  return x;
}

#include "support.h"

// Fills each gap with the last element, which is fast but scrambles the order of the rest.
int remove_value(int a[], int len, int x) {
  int n = len;
  int i = 0;
  while (i < n) {
    if (a[i] == x) {
      a[i] = a[n - 1];
      n--;
    } else {
      i++;
    }
  }
  return n;
}

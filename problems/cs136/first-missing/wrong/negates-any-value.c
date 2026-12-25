#include "support.h"

// Marks value v as seen by making a[v - 1] negative, but doesn't clear out the values that were
// zero or negative to begin with, so they look like marks.
int first_missing(int a[], int len) {
  for (int i = 0; i < len; i++) {
    long long v = a[i] < 0 ? -(long long)a[i] : a[i];
    if (v >= 1 && v <= len && a[v - 1] > 0) a[v - 1] = -a[v - 1];
  }
  for (int i = 0; i < len; i++) {
    if (a[i] >= 0) return i + 1;
  }
  return len + 1;
}

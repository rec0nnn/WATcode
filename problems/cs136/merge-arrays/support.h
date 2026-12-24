#pragma once
#include <stdio.h>

// Writes the alen + blen elements of a and b into out in non-decreasing order.
// requires: a and b are sorted in non-decreasing order; alen, blen >= 0; out has room for
//           alen + blen integers and does not overlap a or b (a or b may be NULL when empty)
void merge_sorted(const int a[], int alen, const int b[], int blen, int out[]);

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_array(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

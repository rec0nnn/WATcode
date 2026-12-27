#pragma once
#include <stdio.h>

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_ints(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

// Returns a new malloc'd array holding a, a+1, ..., b-1, or NULL when b <= a.
// The caller frees it.
// requires: -1000000 <= a, b <= 1000000
int *make_range(int a, int b);

#pragma once
#include <stdio.h>

// Returns a new malloc'd array holding a[0..len-1], or NULL when len is 0. The caller frees it.
// requires: len >= 0; a may be NULL only when len is 0
int *copy_array(const int a[], int len);

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_array(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

#pragma once
#include <stdio.h>

// Keeps one copy of each value at the front of a, in order, and returns how many there are.
// requires: a[0..len-1] is sorted in non-decreasing order; a may be NULL only when len is 0
int dedupe(int a[], int len);

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_array(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

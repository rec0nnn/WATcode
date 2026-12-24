#pragma once
#include <stdio.h>

// Removes every x from a[0..len-1], keeping the order of the rest at the front of a.
// Returns how many values are left.
// requires: len >= 0, and a points to at least len integers (a may be NULL when len is 0)
int remove_value(int a[], int len, int x);

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_array(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

#pragma once
#include <malloc.h>
#include <stdio.h>

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_ints(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

// How many bytes the malloc'd block p was allocated with (0 for NULL). The tests use it to
// check that the new array is sized exactly.
static inline size_t block_bytes(void *p) {
  return p == NULL ? 0 : malloc_usable_size(p);
}

// Returns a new malloc'd array of the elements of a[0..len-1] greater than t, in order, sized
// exactly, and stores their count in *out_len. Returns NULL (and sets *out_len to 0) if there
// are none. The caller frees the result.
// requires: len >= 0, out_len is not NULL
int *filter_above(const int a[], int len, int t, int *out_len);

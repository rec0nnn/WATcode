#pragma once
#include <stddef.h>
#include <stdio.h>
#include <string.h>

// A named score, for sorting structs by one field.
struct entry {
  char name[8];
  int score;
};

// Compares two ints.
static inline int compare_ints(const void *a, const void *b) {
  int x = *(const int *)a;
  int y = *(const int *)b;
  return (x > y) - (x < y);
}

// Compares two characters by how far apart they are.
static inline int compare_chars(const void *a, const void *b) {
  return *(const char *)a - *(const char *)b;
}

// Compares two strings, given pointers to the char pointers in an array of strings.
static inline int compare_strings(const void *a, const void *b) {
  return strcmp(*(const char *const *)a, *(const char *const *)b);
}

// Compares two struct entry values by score only, highest score first.
static inline int compare_scores(const void *a, const void *b) {
  return ((const struct entry *)b)->score - ((const struct entry *)a)->score;
}

// Prints a[0..len-1] separated by spaces, then a newline. Prints "empty" when len is 0.
static inline void print_array(const int a[], int len) {
  if (len == 0) printf("empty");
  for (int i = 0; i < len; i++) printf(i == 0 ? "%d" : " %d", a[i]);
  printf("\n");
}

// Sorts the n elements of size bytes each that start at base. Equal elements keep their order.
// requires: 0 <= n <= 1000, 1 <= size <= 100; base may be NULL only when n is 0
void sort_any(void *base, int n, size_t size, int (*compare)(const void *, const void *));

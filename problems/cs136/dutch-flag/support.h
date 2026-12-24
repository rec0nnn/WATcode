#pragma once
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

// Rearranges a[0..len-1] so the elements less than pivot come first, then those equal to it,
// then those greater. The order inside each group is unspecified.
// requires: len >= 0, and a points to at least len integers (a may be NULL when len is 0)
// time: O(len), one pass, and O(1) extra space
void partition3(int a[], int len, int pivot);

// True when a[0..len-1] has its less, equal and greater groups in that order.
static inline bool is_partitioned(const int a[], int len, int pivot) {
  int group = 0;  // 0 while in the less group, 1 in the equal group, 2 in the greater group
  for (int i = 0; i < len; i++) {
    int g = a[i] < pivot ? 0 : a[i] == pivot ? 1 : 2;
    if (g < group) return false;
    group = g;
  }
  return true;
}

static inline int compare_ints(const void *x, const void *y) {
  int a = *(const int *)x;
  int b = *(const int *)y;
  return (a > b) - (a < b);
}

// Prints the three groups with their values sorted, like "[0 2] [5 5] [7 9]", or
// "not partitioned" followed by the array.
static inline void print_groups(const int a[], int len, int pivot) {
  if (!is_partitioned(a, len, pivot)) {
    printf("not partitioned:");
    for (int i = 0; i < len; i++) printf(" %d", a[i]);
    printf("\n");
    return;
  }
  int *copy = malloc((size_t)(len > 0 ? len : 1) * sizeof *copy);
  if (copy == NULL) abort();
  for (int i = 0; i < len; i++) copy[i] = a[i];
  qsort(copy, (size_t)len, sizeof *copy, compare_ints);
  int i = 0;
  for (int group = 0; group < 3; group++) {
    printf(group == 0 ? "[" : " [");
    bool first = true;
    while (i < len && (group == 0   ? copy[i] < pivot
                       : group == 1 ? copy[i] == pivot
                                    : true)) {
      printf(first ? "%d" : " %d", copy[i]);
      first = false;
      i++;
    }
    printf("]");
  }
  printf("\n");
  free(copy);
}

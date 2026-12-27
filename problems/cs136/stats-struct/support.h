#pragma once
#include <stdio.h>

struct stats {
  int count;
  long long sum;
  int min;
  int max;
};

// Prints the four fields on one line.
static inline void print_stats(const struct stats *s) {
  printf("count %d, sum %lld, min %d, max %d\n", s->count, s->sum, s->min, s->max);
}

// Fills *out with the statistics of a[0..len-1]. Every field is 0 when len is 0.
// requires: len >= 0; out is not NULL; a may be NULL only when len is 0
void fill_stats(const int a[], int len, struct stats *out);

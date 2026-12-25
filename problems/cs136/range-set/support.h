#pragma once
#include <stdbool.h>
#include <stdio.h>

// A set of ints. Its fields are private to the module: you define struct range_set in your file,
// and everyone else uses these functions.
struct range_set;

// A new empty set. The caller must free it with rs_destroy.
struct range_set *rs_create(void);

// Frees s.
void rs_destroy(struct range_set *s);

// Adds the integers lo, lo + 1, ..., hi to s, or removes them from s.
// requires: lo <= hi
void rs_add(struct range_set *s, int lo, int hi);
void rs_remove(struct range_set *s, int lo, int hi);

// Returns true if x is in s.
bool rs_contains(const struct range_set *s, int x);

// How many integers are in s.
long long rs_count(const struct range_set *s);

// How many ranges s is made of, when each is as long as possible.
int rs_ranges(const struct range_set *s);

// Stores the ends of one of those ranges in *lo and *hi. Index 0 is the range of the smallest ints.
// requires: 0 <= index < rs_ranges(s)
void rs_get(const struct range_set *s, int index, int *lo, int *hi);

// Prints the ranges in increasing order, such as "[1..4] [7..7]", and a newline. Prints "empty" for
// an empty set.
static inline void print_set(const struct range_set *s) {
  int n = rs_ranges(s);
  if (n == 0) printf("empty");
  for (int i = 0; i < n; i++) {
    int lo = 0;
    int hi = 0;
    rs_get(s, i, &lo, &hi);
    printf(i == 0 ? "[%d..%d]" : " [%d..%d]", lo, hi);
  }
  printf("\n");
}

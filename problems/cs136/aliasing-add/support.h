#pragma once
#include <stdio.h>

// The fraction num/den, with den > 0. It need not be in lowest terms.
struct fraction {
  int num;
  int den;
};

// Prints f as "num/den" and a newline.
static inline void print_fraction(const struct fraction *f) {
  printf("%d/%d\n", f->num, f->den);
}

// Stores *a + *b in *out, over the least common multiple of their denominators.
// requires: a->den > 0, b->den > 0. out, a and b may point to the same fraction.
void frac_add_into(struct fraction *out, const struct fraction *a, const struct fraction *b);

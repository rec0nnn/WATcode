#pragma once
#include <stdio.h>

// A fraction. Its fields are private to the module: you define struct fraction in your file,
// and everyone else uses these functions.
struct fraction;

// A new fraction equal to num/den, in lowest terms with a positive denominator (zero is 0/1).
// The caller must free it with frac_destroy.
// requires: den != 0
struct fraction *frac_create(int num, int den);

// Frees f.
void frac_destroy(struct fraction *f);

// The numerator and denominator of f, in lowest terms; frac_den is always positive.
int frac_num(const struct fraction *f);
int frac_den(const struct fraction *f);

// New fractions equal to a + b and a * b. The caller must free them with frac_destroy.
struct fraction *frac_add(const struct fraction *a, const struct fraction *b);
struct fraction *frac_mul(const struct fraction *a, const struct fraction *b);

// Prints f as "num/den" and a newline.
static inline void print_frac(const struct fraction *f) {
  printf("%d/%d\n", frac_num(f), frac_den(f));
}

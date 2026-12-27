#include "support.h"

// The greatest common divisor of two positive integers.
static int gcd(int a, int b) {
  while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
  }
  return a;
}

void frac_add_into(struct fraction *out, const struct fraction *a, const struct fraction *b) {
  // Finish reading *a and *b before writing *out, which may be one of them.
  int den = a->den / gcd(a->den, b->den) * b->den;
  int num = a->num * (den / a->den) + b->num * (den / b->den);
  out->num = num;
  out->den = den;
}

#include "support.h"

static int gcd(int a, int b) {
  while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
  }
  return a;
}

// Stores the new denominator first, which changes *a or *b when out points to it.
void frac_add_into(struct fraction *out, const struct fraction *a, const struct fraction *b) {
  out->den = a->den / gcd(a->den, b->den) * b->den;
  out->num = a->num * (out->den / a->den) + b->num * (out->den / b->den);
}

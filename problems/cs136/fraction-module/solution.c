#include <stdlib.h>
#include "support.h"

struct fraction {
  int num;  // carries the sign
  int den;  // always positive, and shares no factor with num
};

// The greatest common divisor of |a| and |b|; gcd(0, b) is |b|.
static int gcd(int a, int b) {
  if (a < 0) a = -a;
  if (b < 0) b = -b;
  while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
  }
  return a;
}

struct fraction *frac_create(int num, int den) {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  int g = gcd(num, den);  // den > 0, so g > 0
  struct fraction *f = malloc(sizeof *f);
  if (f == NULL) abort();
  f->num = num / g;
  f->den = den / g;
  return f;
}

void frac_destroy(struct fraction *f) {
  free(f);
}

int frac_num(const struct fraction *f) {
  return f->num;
}

int frac_den(const struct fraction *f) {
  return f->den;
}

struct fraction *frac_add(const struct fraction *a, const struct fraction *b) {
  return frac_create(a->num * b->den + b->num * a->den, a->den * b->den);
}

struct fraction *frac_mul(const struct fraction *a, const struct fraction *b) {
  return frac_create(a->num * b->num, a->den * b->den);
}

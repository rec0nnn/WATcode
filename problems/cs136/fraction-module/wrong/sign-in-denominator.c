#include <stdlib.h>
#include "support.h"

struct fraction {
  int num;
  int den;
};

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

// Reduces to lowest terms but never moves a negative sign out of the denominator.
struct fraction *frac_create(int num, int den) {
  int g = gcd(num, den);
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

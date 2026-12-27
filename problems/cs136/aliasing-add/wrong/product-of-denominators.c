#include "support.h"

// Uses the product of the denominators, which is not always their least common multiple.
void frac_add_into(struct fraction *out, const struct fraction *a, const struct fraction *b) {
  int num = a->num * b->den + b->num * a->den;
  int den = a->den * b->den;
  out->num = num;
  out->den = den;
}

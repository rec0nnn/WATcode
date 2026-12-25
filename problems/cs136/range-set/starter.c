#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

struct range_set {
  // This has room for one range only. Make it any number.
  bool empty;
  int lo;
  int hi;
};

struct range_set *rs_create(void) {
  struct range_set *s = malloc(sizeof *s);
  if (s == NULL) abort();
  s->empty = true;
  s->lo = 0;
  s->hi = 0;
  return s;
}

void rs_destroy(struct range_set *s) {
  free(s);
}

void rs_add(struct range_set *s, int lo, int hi) {
  s->empty = false;
  s->lo = lo;
  s->hi = hi;
}

void rs_remove(struct range_set *s, int lo, int hi) {
  (void)lo;
  (void)hi;
  s->empty = true;
}

bool rs_contains(const struct range_set *s, int x) {
  return !s->empty && s->lo <= x && x <= s->hi;
}

long long rs_count(const struct range_set *s) {
  return s->empty ? 0 : (long long)s->hi - s->lo + 1;
}

int rs_ranges(const struct range_set *s) {
  return s->empty ? 0 : 1;
}

void rs_get(const struct range_set *s, int index, int *lo, int *hi) {
  (void)index;
  *lo = s->lo;
  *hi = s->hi;
}

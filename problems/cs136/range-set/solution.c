#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

struct range {
  int lo;
  int hi;
};

// The ranges are in increasing order, and between two of them there is always a gap of at least
// one integer that isn't in the set.
struct range_set {
  struct range *ranges;
  int len;
};

struct range_set *rs_create(void) {
  struct range_set *s = malloc(sizeof *s);
  if (s == NULL) abort();
  s->ranges = NULL;
  s->len = 0;
  return s;
}

void rs_destroy(struct range_set *s) {
  free(s->ranges);
  free(s);
}

// Adding or removing makes at most one more range than there was. Both build a new array.
static struct range *new_ranges(const struct range_set *s) {
  struct range *ranges = malloc(((size_t)s->len + 1) * sizeof *ranges);
  if (ranges == NULL) abort();
  return ranges;
}

static void replace_ranges(struct range_set *s, struct range *ranges, int len) {
  free(s->ranges);
  s->ranges = ranges;
  s->len = len;
}

void rs_add(struct range_set *s, int lo, int hi) {
  struct range *out = new_ranges(s);
  int len = 0;
  int i = 0;
  // Ranges that end before lo with a gap in between stay as they are. The sums are long long,
  // because hi + 1 may not be an int.
  while (i < s->len && (long long)s->ranges[i].hi + 1 < lo) out[len++] = s->ranges[i++];
  // Ranges that overlap or touch lo..hi become part of it.
  struct range joined = {lo, hi};
  while (i < s->len && s->ranges[i].lo <= (long long)joined.hi + 1) {
    if (s->ranges[i].lo < joined.lo) joined.lo = s->ranges[i].lo;
    if (s->ranges[i].hi > joined.hi) joined.hi = s->ranges[i].hi;
    i++;
  }
  out[len++] = joined;
  while (i < s->len) out[len++] = s->ranges[i++];
  replace_ranges(s, out, len);
}

void rs_remove(struct range_set *s, int lo, int hi) {
  struct range *out = new_ranges(s);
  int len = 0;
  for (int i = 0; i < s->len; i++) {
    struct range r = s->ranges[i];
    if (r.hi < lo || r.lo > hi) {
      out[len++] = r;
      continue;
    }
    // A piece may stay on either side, or on both. lo - 1 and hi + 1 are safe here, because r
    // has an int beyond them.
    if (r.lo < lo) out[len++] = (struct range){r.lo, lo - 1};
    if (r.hi > hi) out[len++] = (struct range){hi + 1, r.hi};
  }
  replace_ranges(s, out, len);
}

bool rs_contains(const struct range_set *s, int x) {
  for (int i = 0; i < s->len; i++) {
    if (s->ranges[i].lo <= x && x <= s->ranges[i].hi) return true;
  }
  return false;
}

long long rs_count(const struct range_set *s) {
  long long count = 0;
  for (int i = 0; i < s->len; i++) {
    count += (long long)s->ranges[i].hi - s->ranges[i].lo + 1;
  }
  return count;
}

int rs_ranges(const struct range_set *s) {
  return s->len;
}

void rs_get(const struct range_set *s, int index, int *lo, int *hi) {
  *lo = s->ranges[index].lo;
  *hi = s->ranges[index].hi;
}

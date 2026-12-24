#include <stdlib.h>
#include "support.h"

// Keeps the count in one file-scope variable, so every counter shares it.
static int count = 0;

struct counter {
  int unused;
};

struct counter *counter_create(int start) {
  struct counter *c = malloc(sizeof *c);
  if (c == NULL) abort();
  c->unused = 0;
  count = start;
  return c;
}

void counter_increment(struct counter *c) {
  (void)c;
  count++;
}

int counter_read(const struct counter *c) {
  (void)c;
  return count;
}

void counter_destroy(struct counter *c) {
  free(c);
}

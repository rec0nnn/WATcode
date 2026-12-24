#include <stdlib.h>
#include "support.h"

struct counter {
  int value;
};

struct counter *counter_create(int start) {
  struct counter *c = malloc(sizeof *c);
  if (c == NULL) abort();
  c->value = start;
  return c;
}

void counter_increment(struct counter *c) {
  // Add 1 to the counter's value.
  (void)c;
}

int counter_read(const struct counter *c) {
  (void)c;
  return 0;
}

void counter_destroy(struct counter *c) {
  free(c);
}

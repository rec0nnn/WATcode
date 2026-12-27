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
  c->value++;
}

int counter_read(const struct counter *c) {
  return c->value;
}

// Resets the counter instead of freeing it, so every counter leaks.
void counter_destroy(struct counter *c) {
  c->value = 0;
}

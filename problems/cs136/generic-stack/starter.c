#include <stdlib.h>
#include "support.h"

struct ptr_stack {
  // Add what you need to hold any number of items.
  int size;
};

struct ptr_stack *ps_create(void) {
  struct ptr_stack *s = malloc(sizeof *s);
  if (s == NULL) abort();
  s->size = 0;
  return s;
}

void ps_destroy(struct ptr_stack *s) {
  free(s);
}

int ps_size(const struct ptr_stack *s) {
  return s->size;
}

void ps_push(struct ptr_stack *s, void *item) {
  (void)s;
  (void)item;
}

void *ps_peek(const struct ptr_stack *s) {
  (void)s;
  return NULL;
}

void *ps_pop(struct ptr_stack *s) {
  (void)s;
  return NULL;
}

void ps_each(const struct ptr_stack *s, void (*visit)(void *item, void *context), void *context) {
  (void)s;
  (void)visit;
  (void)context;
}

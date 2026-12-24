#include <stdlib.h>
#include "support.h"

struct ptr_stack {
  void **items;
  int size;
  int cap;
};

struct ptr_stack *ps_create(void) {
  struct ptr_stack *s = malloc(sizeof *s);
  if (s == NULL) abort();
  s->cap = 4;
  s->items = malloc((size_t)s->cap * sizeof *s->items);
  if (s->items == NULL) abort();
  s->size = 0;
  return s;
}

void ps_destroy(struct ptr_stack *s) {
  free(s->items);
  free(s);
}

int ps_size(const struct ptr_stack *s) {
  return s->size;
}

// Grows to cap bytes instead of room for cap pointers, so the fifth push breaks.
void ps_push(struct ptr_stack *s, void *item) {
  if (s->size == s->cap) {
    s->cap *= 2;
    void **items = realloc(s->items, (size_t)s->cap);
    if (items == NULL) abort();
    s->items = items;
  }
  s->items[s->size] = item;
  s->size++;
}

void *ps_peek(const struct ptr_stack *s) {
  return s->size == 0 ? NULL : s->items[s->size - 1];
}

void *ps_pop(struct ptr_stack *s) {
  if (s->size == 0) return NULL;
  s->size--;
  return s->items[s->size];
}

void ps_each(const struct ptr_stack *s, void (*visit)(void *item, void *context), void *context) {
  for (int i = s->size - 1; i >= 0; i--) visit(s->items[i], context);
}

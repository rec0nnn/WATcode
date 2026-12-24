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
  s->items = NULL;
  s->size = 0;
  s->cap = 0;
  return s;
}

void ps_destroy(struct ptr_stack *s) {
  free(s->items);
  free(s);
}

int ps_size(const struct ptr_stack *s) {
  return s->size;
}

void ps_push(struct ptr_stack *s, void *item) {
  if (s->size == s->cap) {
    s->cap = s->cap == 0 ? 4 : 2 * s->cap;
    void **items = realloc(s->items, (size_t)s->cap * sizeof *items);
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

// Visits the items in the order they were pushed.
void ps_each(const struct ptr_stack *s, void (*visit)(void *item, void *context), void *context) {
  for (int i = 0; i < s->size; i++) visit(s->items[i], context);
}

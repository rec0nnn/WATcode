#include <stdbool.h>
#include "support.h"

void stack_init(struct stack *s) {
  s->size = 0;
}

bool stack_is_empty(const struct stack *s) {
  return s->size == 0;
}

// Treats the last slot as off limits, so the stack reports full one item too soon.
bool stack_push(struct stack *s, int x) {
  if (s->size >= STACK_CAPACITY - 1) return false;
  s->items[s->size] = x;
  s->size++;
  return true;
}

int stack_peek(const struct stack *s) {
  return s->items[s->size - 1];
}

int stack_pop(struct stack *s) {
  s->size--;
  return s->items[s->size];
}

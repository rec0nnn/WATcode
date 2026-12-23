#include <stdbool.h>
#include "support.h"

void stack_init(struct stack *s) {
  s->size = 0;
}

bool stack_is_empty(const struct stack *s) {
  return s->size == 0;
}

bool stack_push(struct stack *s, int x) {
  // Refuse when full, otherwise store x above the current top.
  (void)s;
  (void)x;
  return false;
}

int stack_peek(const struct stack *s) {
  (void)s;
  return 0;
}

int stack_pop(struct stack *s) {
  (void)s;
  return 0;
}

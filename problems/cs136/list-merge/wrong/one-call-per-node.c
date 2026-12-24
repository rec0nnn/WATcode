#include <stddef.h>
#include "support.h"

// Right for short lists, but long ones need more stack than there is.
struct node *list_merge(struct node *a, struct node *b) {
  if (a == NULL) return b;
  if (b == NULL) return a;
  if (a->value <= b->value) {
    a->next = list_merge(a->next, b);
    return a;
  }
  b->next = list_merge(a, b->next);
  return b;
}

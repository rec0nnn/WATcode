#include <stddef.h>
#include "support.h"

// Ends the result when either list runs out, losing (and leaking) the rest of the other.
struct node *list_merge(struct node *a, struct node *b) {
  if (a == NULL) return b;
  if (b == NULL) return a;
  struct node *first = NULL;
  struct node **link = &first;
  while (a != NULL && b != NULL) {
    if (a->value <= b->value) {
      *link = a;
      a = a->next;
    } else {
      *link = b;
      b = b->next;
    }
    link = &(*link)->next;
  }
  *link = NULL;
  return first;
}

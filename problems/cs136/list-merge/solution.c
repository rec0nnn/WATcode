#include <stddef.h>
#include "support.h"

struct node *list_merge(struct node *a, struct node *b) {
  struct node *first = NULL;
  // Where the next node gets attached: first itself, then the next field of the last node.
  struct node **link = &first;
  while (a != NULL && b != NULL) {
    // On a tie the node from a goes first.
    struct node **from = b->value < a->value ? &b : &a;
    *link = *from;
    link = &(*from)->next;
    *from = *link;
  }
  *link = a != NULL ? a : b;
  return first;
}

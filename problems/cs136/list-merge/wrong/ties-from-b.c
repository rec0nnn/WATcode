#include <stddef.h>
#include "support.h"

// Takes the node from b when the values are equal.
struct node *list_merge(struct node *a, struct node *b) {
  struct node *first = NULL;
  struct node **link = &first;
  while (a != NULL && b != NULL) {
    if (a->value < b->value) {
      *link = a;
      a = a->next;
    } else {
      *link = b;
      b = b->next;
    }
    link = &(*link)->next;
  }
  *link = a != NULL ? a : b;
  return first;
}

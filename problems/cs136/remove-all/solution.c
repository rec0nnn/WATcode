#include <stdlib.h>
#include "support.h"

struct node *remove_all(struct node *list, int value) {
  // A pointer to the link that points at the current node, so the first node is no special case.
  struct node **link = &list;
  while (*link != NULL) {
    struct node *n = *link;
    if (n->value == value) {
      *link = n->next;
      free(n);
    } else {
      link = &n->next;
    }
  }
  return list;
}

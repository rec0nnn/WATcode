#include <stdlib.h>
#include "support.h"

// Unlinks matching nodes but never frees them, so every removal leaks.
struct node *remove_all(struct node *list, int value) {
  struct node **link = &list;
  while (*link != NULL) {
    struct node *n = *link;
    if (n->value == value) {
      *link = n->next;
    } else {
      link = &n->next;
    }
  }
  return list;
}

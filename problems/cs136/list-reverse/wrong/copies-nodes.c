#include <stdlib.h>
#include "support.h"

// Builds a reversed copy and frees the original: the values come out right, but the nodes
// are new ones, not the list's own nodes relinked.
struct node *list_reverse(struct node *list) {
  struct node *copy = NULL;
  while (list != NULL) {
    struct node *n = malloc(sizeof *n);
    if (n == NULL) abort();
    n->value = list->value;
    n->next = copy;
    copy = n;
    struct node *rest = list->next;
    free(list);
    list = rest;
  }
  return copy;
}

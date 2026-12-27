#include <stddef.h>
#include "support.h"

// Correct, but inserts the nodes one by one, walking along the sorted part each time: O(n^2).
struct node *list_sort(struct node *list) {
  struct node *sorted = NULL;
  while (list != NULL) {
    struct node *n = list;
    list = list->next;
    struct node **link = &sorted;
    while (*link != NULL && (*link)->value <= n->value) link = &(*link)->next;
    n->next = *link;
    *link = n;
  }
  return sorted;
}

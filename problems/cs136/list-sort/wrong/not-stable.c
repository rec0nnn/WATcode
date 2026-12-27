#include <stddef.h>
#include "support.h"

// Merges two sorted lists. On a tie, the node from b goes first, which turns equal nodes around.
static struct node *merge(struct node *a, struct node *b) {
  struct node *first = NULL;
  struct node **link = &first;  // where the next node gets attached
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

// Takes the first n nodes off *list and returns them sorted. The calls are only as deep as n can be
// halved, about 18 for the longest lists.
static struct node *sort_front(struct node **list, int n) {
  if (n == 1) {
    struct node *only = *list;
    *list = only->next;
    only->next = NULL;
    return only;
  }
  struct node *left = sort_front(list, n / 2);
  struct node *right = sort_front(list, n - n / 2);
  return merge(left, right);
}

struct node *list_sort(struct node *list) {
  int len = 0;
  for (const struct node *n = list; n != NULL; n = n->next) len++;
  return len == 0 ? NULL : sort_front(&list, len);
}

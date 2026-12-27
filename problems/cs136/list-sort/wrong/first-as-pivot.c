#include <stddef.h>
#include "support.h"

// Quicksort around the first node: fast on shuffled lists, but O(n^2) time and one call per node
// on a list that is already sorted.
struct node *list_sort(struct node *list) {
  if (list == NULL || list->next == NULL) return list;
  struct node *pivot = list;
  struct node *less = NULL;
  struct node *rest = NULL;
  struct node **less_end = &less;
  struct node **rest_end = &rest;
  for (struct node *n = list->next; n != NULL; n = n->next) {
    if (n->value < pivot->value) {
      *less_end = n;
      less_end = &n->next;
    } else {
      *rest_end = n;
      rest_end = &n->next;
    }
  }
  *less_end = NULL;
  *rest_end = NULL;
  pivot->next = list_sort(rest);
  struct node *first = list_sort(less);
  if (first == NULL) return pivot;
  struct node *last = first;
  while (last->next != NULL) last = last->next;
  last->next = pivot;
  return first;
}

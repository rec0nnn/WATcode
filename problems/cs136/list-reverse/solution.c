#include <stddef.h>
#include "support.h"

struct node *list_reverse(struct node *list) {
  // done is the reversed front part; list is what is left to move across.
  struct node *done = NULL;
  while (list != NULL) {
    struct node *rest = list->next;
    list->next = done;
    done = list;
    list = rest;
  }
  return done;
}

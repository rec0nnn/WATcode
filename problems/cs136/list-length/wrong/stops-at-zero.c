#include <stddef.h>
#include "support.h"

// Treats a value of 0 as the end of the list, like the terminator of a string.
int list_length(const struct node *list) {
  int len = 0;
  for (const struct node *n = list; n != NULL && n->value != 0; n = n->next) len++;
  return len;
}

#include <stddef.h>
#include "support.h"

int list_length(const struct node *list) {
  int len = 0;
  for (const struct node *n = list; n != NULL; n = n->next) len++;
  return len;
}

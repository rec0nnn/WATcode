#include <stddef.h>
#include "support.h"

// Stops at the last node instead of after it, so that node is never counted.
int list_length(const struct node *list) {
  int len = 0;
  if (list == NULL) return 0;
  while (list->next != NULL) {
    len++;
    list = list->next;
  }
  return len;
}

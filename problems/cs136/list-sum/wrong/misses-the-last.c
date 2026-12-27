#include <stddef.h>
#include "support.h"

// Stops at the last node without adding its value.
long long list_sum(const struct node *list) {
  long long sum = 0;
  while (list != NULL && list->next != NULL) {
    sum += list->value;
    list = list->next;
  }
  return sum;
}

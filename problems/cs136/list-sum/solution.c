#include <stddef.h>
#include "support.h"

long long list_sum(const struct node *list) {
  long long sum = 0;
  for (const struct node *n = list; n != NULL; n = n->next) sum += n->value;
  return sum;
}

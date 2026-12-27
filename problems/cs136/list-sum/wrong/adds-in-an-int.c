#include <stddef.h>
#include "support.h"

// Adds up in an int, which overflows before the result becomes a long long.
long long list_sum(const struct node *list) {
  int sum = 0;
  for (const struct node *n = list; n != NULL; n = n->next) sum += n->value;
  return sum;
}

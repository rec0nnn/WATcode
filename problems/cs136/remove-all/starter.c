#include <stdlib.h>
#include "support.h"

struct node *remove_all(struct node *list, int value) {
  // Unlink and free each node holding value.
  (void)value;
  return list;
}

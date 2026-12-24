#include <stdlib.h>
#include "support.h"

void intvec_push(struct intvec *v, int x) {
  // Grow v->data with realloc when it is full, then store x.
  (void)v;
  (void)x;
}

void intvec_destroy(struct intvec *v) {
  free(v->data);
  v->data = NULL;
  v->len = 0;
  v->cap = 0;
}

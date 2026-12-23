#include <stdlib.h>
#include "support.h"

// Grows by one slot at a time: the values are right, but every push reallocates and the
// capacity doesn't follow the doubling rule.
void intvec_push(struct intvec *v, int x) {
  if (v->len == v->cap) {
    int cap = v->cap + 1;
    int *data = realloc(v->data, (size_t)cap * sizeof *data);
    if (data == NULL) abort();
    v->data = data;
    v->cap = cap;
  }
  v->data[v->len] = x;
  v->len++;
}

void intvec_destroy(struct intvec *v) {
  free(v->data);
  v->data = NULL;
  v->len = 0;
  v->cap = 0;
}

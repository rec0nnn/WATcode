#include <stdlib.h>
#include "support.h"

// Asks realloc for cap bytes instead of cap ints, so pushes write past the end of the block.
void intvec_push(struct intvec *v, int x) {
  if (v->len == v->cap) {
    int cap = v->cap == 0 ? 4 : 2 * v->cap;
    int *data = realloc(v->data, (size_t)cap);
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

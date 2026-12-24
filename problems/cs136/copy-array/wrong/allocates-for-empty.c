#include <stdlib.h>
#include "support.h"

// Forgets the empty case: malloc(0) returns a block that nobody expects to free.
int *copy_array(const int a[], int len) {
  int *copy = malloc((size_t)len * sizeof *copy);
  for (int i = 0; i < len; i++) copy[i] = a[i];
  return copy;
}

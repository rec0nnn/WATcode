#include <stdlib.h>
#include "support.h"

int *copy_array(const int a[], int len) {
  if (len == 0) return NULL;
  int *copy = malloc((size_t)len * sizeof *copy);
  if (copy == NULL) abort();
  for (int i = 0; i < len; i++) copy[i] = a[i];
  return copy;
}

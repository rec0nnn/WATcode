#include <string.h>
#include "support.h"

void sort_any(void *base, int n, size_t size, int (*compare)(const void *, const void *)) {
  // Insert each element into the sorted part before it.
  (void)base;
  (void)n;
  (void)size;
  (void)compare;
}

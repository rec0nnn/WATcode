#include <string.h>
#include "support.h"

// Shifts equal elements too, which turns their order around.
void sort_any(void *base, int n, size_t size, int (*compare)(const void *, const void *)) {
  char *first = base;
  char moving[100];
  for (int i = 1; i < n; i++) {
    char *hole = first + (size_t)i * size;
    memcpy(moving, hole, size);
    while (hole > first && compare(hole - size, moving) >= 0) {
      memcpy(hole, hole - size, size);
      hole -= size;
    }
    memcpy(hole, moving, size);
  }
}

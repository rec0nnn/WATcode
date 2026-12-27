#include <string.h>
#include "support.h"

#define MAX_SIZE 100

void sort_any(void *base, int n, size_t size, int (*compare)(const void *, const void *)) {
  char *first = base;
  char moving[MAX_SIZE];
  for (int i = 1; i < n; i++) {
    // hole is where the moving element would go; larger elements shift right past it.
    char *hole = first + (size_t)i * size;
    memcpy(moving, hole, size);
    while (hole > first && compare(hole - size, moving) > 0) {
      memcpy(hole, hole - size, size);
      hole -= size;
    }
    memcpy(hole, moving, size);
  }
}

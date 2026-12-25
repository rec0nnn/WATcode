#include <stddef.h>
#include "support.h"

// The heap's memory. It keeps its value between calls.
static unsigned char *heap;
static int heap_size;

void heap_init(void *memory, int size) {
  heap = memory;
  heap_size = size;
}

void *heap_alloc(int n) {
  // What do the 16 bytes before each block have to say, so that you can find free memory?
  (void)n;
  return NULL;
}

void heap_free(void *p) {
  (void)p;
}

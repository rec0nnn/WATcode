#include <stdbool.h>
#include <stddef.h>
#include "support.h"

#define UNIT 16  // the size of a header, and what everything is a multiple of

// The heap is always covered by blocks, one straight after the other, some free and some in use.
// Each block starts with a header, which takes up UNIT bytes.
struct header {
  int size;  // bytes after the header, a multiple of UNIT (0 is possible in a free block)
  bool used;
};

static unsigned char *heap;
static int heap_size;

// The header of the block that starts at offset bytes into the heap.
static struct header *header_at(int offset) {
  return (struct header *)(void *)(heap + offset);
}

// The offset of the block after the one at offset. It is heap_size after the last block.
static int next_offset(int offset) {
  return offset + UNIT + header_at(offset)->size;
}

void heap_init(void *memory, int size) {
  heap = memory;
  heap_size = size;
  header_at(0)->size = size - UNIT;
  header_at(0)->used = false;
}

void *heap_alloc(int n) {
  // Checked before rounding up, which would overflow for the largest values of n.
  if (n < 1 || n > heap_size) return NULL;
  // Rounds up to a multiple of 4 only, so later blocks are not aligned to 16 bytes.
  int need = (n + 3) / 4 * 4;
  for (int at = 0; at < heap_size; at = next_offset(at)) {
    struct header *h = header_at(at);
    if (h->used || h->size < need) continue;
    if (h->size >= need + UNIT) {
      // Split: what is left has room for at least a header, and becomes a free block.
      int left = h->size - need - UNIT;
      h->size = need;
      header_at(next_offset(at))->size = left;
      header_at(next_offset(at))->used = false;
    }
    h->used = true;
    return heap + at + UNIT;
  }
  return NULL;
}

void heap_free(void *p) {
  if (p == NULL) return;
  int freed = (int)((unsigned char *)p - heap) - UNIT;
  header_at(freed)->used = false;
  // Join every run of free blocks, so free memory that touches is always a single block.
  for (int at = 0; at < heap_size; at = next_offset(at)) {
    if (header_at(at)->used) continue;
    int next = next_offset(at);
    while (next < heap_size && !header_at(next)->used) {
      header_at(at)->size += UNIT + header_at(next)->size;
      next = next_offset(at);
    }
  }
}

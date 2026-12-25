#pragma once
#include <stddef.h>

// Starts a new, empty heap in memory[0..size-1], forgetting any heap from before.
// requires: memory is aligned to 16 bytes; size is a multiple of 16 from 16 to 65536
void heap_init(void *memory, int size);

// Returns a pointer to n unused bytes of the heap, aligned to 16 bytes, or NULL if there is no
// stretch of free memory that holds 16 bytes and n rounded up to a multiple of 16, or if n < 1.
void *heap_alloc(int n);

// Gives back the block at p. Does nothing if p is NULL.
// requires: p is NULL, or came from heap_alloc since the last heap_init and wasn't freed since
void heap_free(void *p);

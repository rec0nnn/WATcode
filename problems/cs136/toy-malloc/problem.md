---
title: Your own malloc
difficulty: hard
language: c
topics: [memory-model]
points: 90
order: 3
---

Write a small version of `malloc` and `free` that hands out pieces of one stretch of memory:

- `heap_init(memory, size)` starts a new, empty heap in the `size` bytes at `memory`. It may be
  called again later with the same or other memory, and then the old heap is forgotten.
- `heap_alloc(n)` returns a pointer to `n` bytes inside that memory that nobody else is using, or
  `NULL` if there is no room or `n` is less than 1.
- `heap_free(p)` gives back the bytes at `p`, a pointer that `heap_alloc` returned and that wasn't
  freed since. `heap_free(NULL)` does nothing.

```c
heap_init(memory, 96);
char *a = heap_alloc(20);   // takes 16 + 32 bytes
char *b = heap_alloc(10);   // takes 16 + 16 bytes
heap_alloc(1);              // => NULL: only 16 bytes are left
heap_free(a);
heap_free(b);
heap_alloc(80);             // => not NULL: the whole heap is free again
```

Every allocation takes a block of memory made of exactly **16 bytes for your own bookkeeping**,
followed by the `n` bytes the caller gets, rounded up to a multiple of 16. `memory` is aligned to 16
bytes and `size` is a multiple of 16, so every pointer you return is aligned to 16 bytes too.

Memory must not be wasted. `heap_alloc` may return `NULL` only when no stretch of free memory is long
enough for the block, where free memory that touches is **one stretch**, whatever blocks it used to
belong to. If several stretches are long enough, use any of them.

`size` is from 16 to 65536, and `n` can be any `int`. Keep the bookkeeping inside `memory`: apart
from that, use only a few variables of your own, no arrays, and not the real `malloc`. The caller may
write anything to its own bytes, but never to your 16. The contents of new memory don't matter.

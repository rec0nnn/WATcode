---
title: Ring buffer queue
difficulty: medium
language: c
topics: [adts]
points: 30
order: 2
---

`support.h` declares `struct queue`, a queue of at most `QUEUE_CAPACITY` (5) integers kept in an
array. Write its five operations: `queue_init`, `queue_is_empty`, `queue_add`, `queue_front` and
`queue_remove`.

```c
struct queue q;
queue_init(&q);
queue_add(&q, 4);
queue_add(&q, 9);
queue_remove(&q);   // => 4
queue_front(&q);    // => 9
```

The first item added is the first removed. `queue_add` returns `true` when it adds the item, and
`false` when the queue already holds `QUEUE_CAPACITY` items: then it changes nothing.
`queue_front` and `queue_remove` are only called on a queue that isn't empty.

Never shift the items. The array is used as a ring: `front` is the index of the oldest item, the
others follow it, and after the last index comes index 0 again. Removing an item moves `front` one
place along the ring, and `size` is always the number of items. A new queue has `front` 0.

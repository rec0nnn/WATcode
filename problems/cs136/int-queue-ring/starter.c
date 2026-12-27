#include <stdbool.h>
#include "support.h"

void queue_init(struct queue *q) {
  q->front = 0;
  q->size = 0;
}

bool queue_is_empty(const struct queue *q) {
  return q->size == 0;
}

bool queue_add(struct queue *q, int x) {
  // Refuse when full, otherwise store x after the newest item.
  (void)q;
  (void)x;
  return false;
}

int queue_front(const struct queue *q) {
  return q->items[0];
}

int queue_remove(struct queue *q) {
  // Move front along the ring.
  return q->items[0];
}

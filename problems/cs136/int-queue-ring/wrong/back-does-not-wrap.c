#include <stdbool.h>
#include "support.h"

void queue_init(struct queue *q) {
  q->front = 0;
  q->size = 0;
}

bool queue_is_empty(const struct queue *q) {
  return q->size == 0;
}

// Wraps front but not the back, so it writes past the end of the array.
bool queue_add(struct queue *q, int x) {
  if (q->size == QUEUE_CAPACITY) return false;
  q->items[q->front + q->size] = x;
  q->size++;
  return true;
}

int queue_front(const struct queue *q) {
  return q->items[q->front];
}

int queue_remove(struct queue *q) {
  int x = q->items[q->front];
  q->front = (q->front + 1) % QUEUE_CAPACITY;
  q->size--;
  return x;
}

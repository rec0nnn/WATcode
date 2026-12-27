#include <stdbool.h>
#include "support.h"

void queue_init(struct queue *q) {
  q->front = 0;
  q->size = 0;
}

bool queue_is_empty(const struct queue *q) {
  return q->size == 0;
}

// Calls the queue full once the back reaches the end, although removed items left room.
bool queue_add(struct queue *q, int x) {
  if (q->front + q->size == QUEUE_CAPACITY) return false;
  q->items[q->front + q->size] = x;
  q->size++;
  return true;
}

int queue_front(const struct queue *q) {
  return q->items[q->front];
}

int queue_remove(struct queue *q) {
  int x = q->items[q->front];
  q->front++;
  q->size--;
  return x;
}

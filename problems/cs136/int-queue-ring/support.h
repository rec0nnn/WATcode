#pragma once
#include <stdbool.h>

#define QUEUE_CAPACITY 5

// A queue of at most QUEUE_CAPACITY ints. The oldest item is items[front], and the size items
// follow it around the ring: index 0 comes after index QUEUE_CAPACITY - 1.
struct queue {
  int items[QUEUE_CAPACITY];
  int front;
  int size;
};

// Makes q an empty queue, with front 0.
void queue_init(struct queue *q);

// Returns true if q holds no items.
bool queue_is_empty(const struct queue *q);

// Adds x at the back of q and returns true, or returns false (changing nothing) if q is full.
bool queue_add(struct queue *q, int x);

// Returns the oldest item of q without removing it.
// requires: q is not empty
int queue_front(const struct queue *q);

// Removes the oldest item of q and returns it.
// requires: q is not empty
int queue_remove(struct queue *q);

#include <stddef.h>
#include "support.h"

// Detects the loop correctly but returns the cell where the two walkers meet, which is some
// cell of the loop and not necessarily its first.
const struct cell *cycle_start(const struct cell cells[], int len, int start) {
  (void)len;
  int slow = start;
  int fast = start;
  do {
    if (cells[fast].next == -1) return NULL;
    fast = cells[fast].next;
    if (cells[fast].next == -1) return NULL;
    fast = cells[fast].next;
    slow = cells[slow].next;
  } while (slow != fast);
  return &cells[slow];
}

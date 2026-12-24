#include <stddef.h>
#include "support.h"

const struct cell *cycle_start(const struct cell cells[], int len, int start) {
  (void)len;
  // A slow walker moves one cell at a time and a fast one two; they meet only inside a loop.
  int slow = start;
  int fast = start;
  do {
    if (cells[fast].next == -1) return NULL;
    fast = cells[fast].next;
    if (cells[fast].next == -1) return NULL;
    fast = cells[fast].next;
    slow = cells[slow].next;
  } while (slow != fast);

  // The meeting cell is as far from the loop's first cell (going forward) as start is, up to
  // whole laps, so two walkers moving one step at a time meet exactly there.
  slow = start;
  while (slow != fast) {
    slow = cells[slow].next;
    fast = cells[fast].next;
  }
  return &cells[slow];
}

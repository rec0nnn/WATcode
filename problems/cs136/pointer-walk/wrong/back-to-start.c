#include <stddef.h>
#include "support.h"

// Assumes a loop always comes back to the start cell, so a chain that leads into a loop
// further on is reported as having none.
const struct cell *cycle_start(const struct cell cells[], int len, int start) {
  int cur = start;
  for (int steps = 0; steps < len; steps++) {
    cur = cells[cur].next;
    if (cur == -1) return NULL;
    if (cur == start) return &cells[start];
  }
  return NULL;
}

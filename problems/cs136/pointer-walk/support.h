#pragma once
#include <stddef.h>

struct cell {
  int value;
  int next;  // the index of the following cell, or -1
};

// Follows next from cells[start]. Returns a pointer to the first cell of the loop the walk
// ends in, or NULL if the walk reaches a next of -1.
// requires: 1 <= len, 0 <= start < len, every next is -1 or in [0, len)
// time: O(len), and O(1) extra space
const struct cell *cycle_start(const struct cell cells[], int len, int start);

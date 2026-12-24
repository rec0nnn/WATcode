#pragma once
#include <stdio.h>

// A rectangle with its bottom-left corner at (x, y).
struct rect {
  int x;
  int y;
  int width;
  int height;
};

// Prints "x y width height" and a newline.
static inline void print_rect(struct rect r) {
  printf("%d %d %d %d\n", r.x, r.y, r.width, r.height);
}

// Returns the rectangle where a and b overlap, or {0, 0, 0, 0} if they share no area.
// requires: the width and height of a and b are at least 1
struct rect rect_overlap(struct rect a, struct rect b);

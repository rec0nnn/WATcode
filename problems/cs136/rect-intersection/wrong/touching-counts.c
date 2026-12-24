#include "support.h"

static int max(int a, int b) {
  return a > b ? a : b;
}

static int min(int a, int b) {
  return a < b ? a : b;
}

// Uses <= where < is needed, so rectangles that only touch "overlap" with no area.
struct rect rect_overlap(struct rect a, struct rect b) {
  int left = max(a.x, b.x);
  int right = min(a.x + a.width, b.x + b.width);
  int bottom = max(a.y, b.y);
  int top = min(a.y + a.height, b.y + b.height);
  struct rect r = {0, 0, 0, 0};
  if (left <= right && bottom <= top) {
    r.x = left;
    r.y = bottom;
    r.width = right - left;
    r.height = top - bottom;
  }
  return r;
}

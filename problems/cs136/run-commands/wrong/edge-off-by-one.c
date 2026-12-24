#include <stdio.h>
#include "support.h"

static const char NAMES[4] = {'N', 'E', 'S', 'W'};
static const int DX[4] = {0, 1, 0, -1};
static const int DY[4] = {1, 0, -1, 0};

static int limit(int v, int max) {
  if (v < 0) return 0;
  if (v > max) return max;
  return v;
}

// Treats the width and height as the largest column and row, so the robot can go one square
// past the east and north walls.
void run_robot(void) {
  int width = 0;
  int height = 0;
  if (scanf("%d %d", &width, &height) != 2) return;
  int x = 0;
  int y = 0;
  int dir = 0;
  int hits = 0;
  char cmd[16];
  while (scanf("%15s", cmd) == 1) {
    if (cmd[0] == 'L') {
      dir = (dir + 3) % 4;
    } else if (cmd[0] == 'R') {
      dir = (dir + 1) % 4;
    } else if (cmd[0] == 'F') {
      int n = 0;
      if (scanf("%d", &n) != 1) break;
      int want_x = x + DX[dir] * n;
      int want_y = y + DY[dir] * n;
      x = limit(want_x, width);
      y = limit(want_y, height);
      if (x != want_x || y != want_y) hits++;
    }
  }
  printf("%d %d %c\nhits %d\n", x, y, NAMES[dir], hits);
}

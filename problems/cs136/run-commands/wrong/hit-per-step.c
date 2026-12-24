#include <stdio.h>
#include "support.h"

static const char NAMES[4] = {'N', 'E', 'S', 'W'};
static const int DX[4] = {0, 1, 0, -1};
static const int DY[4] = {1, 0, -1, 0};

// Walks one square at a time and counts every blocked step, so one command can count as
// several hits.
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
      for (int i = 0; i < n; i++) {
        int nx = x + DX[dir];
        int ny = y + DY[dir];
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) {
          hits++;
        } else {
          x = nx;
          y = ny;
        }
      }
    }
  }
  printf("%d %d %c\nhits %d\n", x, y, NAMES[dir], hits);
}

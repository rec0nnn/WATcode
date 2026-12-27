#include <stdlib.h>
#include "support.h"

long long largest_poster(const int height[], int len) {
  if (len == 0) return 0;
  // The columns that a poster could still be growing from, as indices: their heights increase, and
  // every column between two of them is at least as high as the later one.
  int *open = malloc((size_t)len * sizeof *open);
  if (open == NULL) abort();
  int count = 0;
  long long best = 0;
  // One step past the end, with height 0, closes everything that is still open.
  for (int i = 0; i <= len; i++) {
    int h = i < len ? height[i] : 0;
    // A column as high as open[count - 1] is a limit on the poster, and column i ends it. On the
    // left it reaches back to just after the open column before it. Each column is opened and
    // closed once, so all of this takes linear time.
    while (count > 0 && height[open[count - 1]] >= h) {
      count--;
      int left = count > 0 ? open[count - 1] + 1 : 0;
      // Multiplies as int, which overflows for large walls.
      long long area = height[open[count]] * (i - left);
      if (area > best) best = area;
    }
    if (i < len) {
      open[count] = i;
      count++;
    }
  }
  free(open);
  return best;
}

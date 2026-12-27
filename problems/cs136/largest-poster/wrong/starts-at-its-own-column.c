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
    // Starts each poster at the column that limits its height, forgetting the higher ones that were
    // already closed on its left.
    while (count > 0 && height[open[count - 1]] >= h) {
      count--;
      int left = open[count];
      long long area = (long long)height[open[count]] * (i - left);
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

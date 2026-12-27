#include "support.h"

// Correct, but walks left and right from every column, which is O(n^2) on a flat wall.
long long largest_poster(const int height[], int len) {
  long long best = 0;
  for (int i = 0; i < len; i++) {
    int left = i;
    int right = i;
    while (left > 0 && height[left - 1] >= height[i]) left--;
    while (right < len - 1 && height[right + 1] >= height[i]) right++;
    long long area = (long long)height[i] * (right - left + 1);
    if (area > best) best = area;
  }
  return best;
}

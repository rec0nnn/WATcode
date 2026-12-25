#include "support.h"

long long largest_poster(const int height[], int len) {
  // This only tries posters that are one column wide.
  long long best = 0;
  for (int i = 0; i < len; i++) {
    if (height[i] > best) best = height[i];
  }
  return best;
}

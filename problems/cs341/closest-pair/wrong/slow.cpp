#include <algorithm>
#include <vector>
#include "support.h"

// Correct, but compares every pair: O(n^2).
long long closest_pair(const std::vector<Point> &points) {
  long long best = -1;
  for (std::size_t i = 0; i < points.size(); i++) {
    for (std::size_t j = i + 1; j < points.size(); j++) {
      const long long dx = static_cast<long long>(points[i].x) - points[j].x;
      const long long dy = static_cast<long long>(points[i].y) - points[j].y;
      const long long d = dx * dx + dy * dy;
      if (best < 0 || d < best) best = d;
    }
  }
  return best;
}

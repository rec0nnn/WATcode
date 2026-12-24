#include <algorithm>
#include <vector>
#include "support.h"

static long long squared_distance(const Point &a, const Point &b) {
  const long long dx = static_cast<long long>(a.x) - b.x;
  const long long dy = static_cast<long long>(a.y) - b.y;
  return dx * dx + dy * dy;
}

long long closest_pair(const std::vector<Point> &points) {
  // Only compares neighbours in the given order: replace this with divide and conquer.
  long long best = squared_distance(points[0], points[1]);
  for (std::size_t i = 1; i + 1 < points.size(); i++) {
    best = std::min(best, squared_distance(points[i], points[i + 1]));
  }
  return best;
}

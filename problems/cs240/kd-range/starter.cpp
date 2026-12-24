#include <vector>
#include "support.h"

std::vector<std::vector<Point>> range_report(const std::vector<Point> &points,
                                             const std::vector<Box> &boxes) {
  // Reports nothing yet: build a kd-tree from points and replace this.
  (void)points;
  return std::vector<std::vector<Point>>(boxes.size());
}

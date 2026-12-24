#include <algorithm>
#include <vector>
#include "support.h"

// Sorts the points once, then checks every point against every box: correct, but
// O(n) per box.
std::vector<std::vector<Point>> range_report(const std::vector<Point> &points,
                                             const std::vector<Box> &boxes) {
  std::vector<Point> pts = points;
  std::sort(pts.begin(), pts.end(), [](const Point &a, const Point &c) {
    return a.x != c.x ? a.x < c.x : a.y < c.y;
  });
  std::vector<std::vector<Point>> reports;
  for (const Box &b : boxes) {
    std::vector<Point> out;
    for (const Point &p : pts) {
      if (b.x1 <= p.x && p.x <= b.x2 && b.y1 <= p.y && p.y <= b.y2) out.push_back(p);
    }
    reports.push_back(out);
  }
  return reports;
}

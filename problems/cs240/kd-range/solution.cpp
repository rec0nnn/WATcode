#include <algorithm>
#include <utility>
#include <vector>
#include "support.h"

namespace {

// The tree is implicit in the array: the subtree on [lo, hi) has its splitting point at the
// middle, the points left of the middle on one side and the points right of it on the other.
void build(std::vector<Point> &pts, int lo, int hi, bool by_x) {
  if (hi - lo <= 1) return;
  const int mid = lo + (hi - lo) / 2;
  std::nth_element(pts.begin() + lo, pts.begin() + mid, pts.begin() + hi,
                   [by_x](const Point &a, const Point &b) { return by_x ? a.x < b.x : a.y < b.y; });
  build(pts, lo, mid, !by_x);
  build(pts, mid + 1, hi, !by_x);
}

void query(const std::vector<Point> &pts, int lo, int hi, bool by_x, const Box &b,
           std::vector<Point> &out) {
  if (lo >= hi) return;
  const int mid = lo + (hi - lo) / 2;
  const Point &p = pts[mid];
  if (b.x1 <= p.x && p.x <= b.x2 && b.y1 <= p.y && p.y <= b.y2) out.push_back(p);
  const int split = by_x ? p.x : p.y;
  const int low = by_x ? b.x1 : b.y1, high = by_x ? b.x2 : b.y2;
  // nth_element leaves values equal to the split on both sides, so both tests are inclusive.
  if (low <= split) query(pts, lo, mid, !by_x, b, out);
  if (split <= high) query(pts, mid + 1, hi, !by_x, b, out);
}

}  // namespace

std::vector<std::vector<Point>> range_report(const std::vector<Point> &points,
                                             const std::vector<Box> &boxes) {
  std::vector<Point> pts = points;
  build(pts, 0, static_cast<int>(pts.size()), true);
  std::vector<std::vector<Point>> reports;
  reports.reserve(boxes.size());
  for (const Box &b : boxes) {
    std::vector<Point> out;
    query(pts, 0, static_cast<int>(pts.size()), true, b, out);
    std::sort(out.begin(), out.end(), [](const Point &a, const Point &c) {
      return a.x != c.x ? a.x < c.x : a.y < c.y;
    });
    reports.push_back(std::move(out));
  }
  return reports;
}

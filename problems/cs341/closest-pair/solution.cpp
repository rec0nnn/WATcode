#include <algorithm>
#include <vector>
#include "support.h"

static long long squared_distance(const Point &a, const Point &b) {
  const long long dx = static_cast<long long>(a.x) - b.x;
  const long long dy = static_cast<long long>(a.y) - b.y;
  return dx * dx + dy * dy;
}

static bool by_y(const Point &a, const Point &b) { return a.y < b.y; }

// p[lo, hi) is sorted by x and holds at least two points. Returns their closest squared
// distance and leaves them sorted by y, so the caller can merge instead of sorting again.
static long long solve(std::vector<Point> &p, int lo, int hi, std::vector<Point> &scratch) {
  if (hi - lo <= 3) {
    long long best = squared_distance(p[lo], p[lo + 1]);
    for (int i = lo; i < hi; i++) {
      for (int j = i + 1; j < hi; j++) best = std::min(best, squared_distance(p[i], p[j]));
    }
    std::sort(p.begin() + lo, p.begin() + hi, by_y);
    return best;
  }
  const int mid = lo + (hi - lo) / 2;
  const long long midX = p[mid].x;  // read before the halves are re-sorted by y
  long long best = std::min(solve(p, lo, mid, scratch), solve(p, mid, hi, scratch));
  std::merge(p.begin() + lo, p.begin() + mid, p.begin() + mid, p.begin() + hi, scratch.begin(),
             by_y);
  std::copy(scratch.begin(), scratch.begin() + (hi - lo), p.begin() + lo);

  // The strip: points close enough to the line to pair with one on the other side.
  std::vector<Point> strip;
  for (int i = lo; i < hi; i++) {
    const long long dx = p[i].x - midX;
    if (dx * dx < best) strip.push_back(p[i]);
  }
  for (std::size_t i = 0; i < strip.size(); i++) {
    for (std::size_t j = i + 1; j < strip.size(); j++) {
      const long long dy = static_cast<long long>(strip[j].y) - strip[i].y;
      if (dy * dy >= best) break;
      best = std::min(best, squared_distance(strip[i], strip[j]));
    }
  }
  return best;
}

long long closest_pair(const std::vector<Point> &points) {
  std::vector<Point> p = points;
  std::sort(p.begin(), p.end(), [](const Point &a, const Point &b) { return a.x < b.x; });
  std::vector<Point> scratch(p.size());
  return solve(p, 0, static_cast<int>(p.size()), scratch);
}

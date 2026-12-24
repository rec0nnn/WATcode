#include <algorithm>
#include "support.h"

Interval::Interval(int a, int b) : lo_{std::min(a, b)}, hi_{std::max(a, b)} {}

int Interval::length() const { return hi_ - lo_; }

bool Interval::contains(int x) const { return lo_ <= x && x <= hi_; }

bool Interval::overlaps(const Interval &other) const {
  return lo_ < other.hi_ && other.lo_ < hi_;  // touching ends do not count
}

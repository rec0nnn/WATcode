#include "support.h"

Interval::Interval(int a, int b) : lo_{a}, hi_{b} {}

int Interval::length() const { return hi_ - lo_; }

bool Interval::contains(int x) const { return lo_ < x && x < hi_; }

bool Interval::overlaps(const Interval &other) const {
  // Write this.
  (void)other;
  return false;
}

#pragma once

// A closed range of integers [lo, hi], with lo <= hi.
class Interval {
 public:
  // The interval between a and b, in either order.
  Interval(int a, int b);
  int lo() const { return lo_; }
  int hi() const { return hi_; }
  int length() const;
  bool contains(int x) const;
  bool overlaps(const Interval &other) const;

 private:
  int lo_;
  int hi_;
};

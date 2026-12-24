#pragma once
#include <iostream>
#include <vector>

struct Point {
  int x;
  int y;
};

// The closed rectangle x1 <= x <= x2, y1 <= y <= y2. Always x1 <= x2 and y1 <= y2.
struct Box {
  int x1;
  int x2;
  int y1;
  int y2;
};

// For each box, the points inside it (edges included), sorted by x, then by y.
std::vector<std::vector<Point>> range_report(const std::vector<Point> &points,
                                             const std::vector<Box> &boxes);

// Prints one line per box: "(x,y)" for each point, separated by spaces, or "-" for none.
inline void print_reports(const std::vector<std::vector<Point>> &reports) {
  for (const auto &found : reports) {
    if (found.empty()) std::cout << "-";
    for (std::size_t i = 0; i < found.size(); i++) {
      std::cout << (i ? " " : "") << "(" << found[i].x << "," << found[i].y << ")";
    }
    std::cout << "\n";
  }
}

// The number of points reported and a checksum of them in order, for large tests.
inline void print_summary(const std::vector<std::vector<Point>> &reports) {
  long long total = 0;
  unsigned long long hash = 0;
  for (const auto &found : reports) {
    total += static_cast<long long>(found.size());
    for (const Point &p : found) hash = (hash * 1000003 + p.x) * 1000003 + p.y;
    hash = hash * 31 + 1;
  }
  std::cout << total << " " << hash << "\n";
}

#pragma once
#include <vector>

struct Point {
  int x;
  int y;
};

// The smallest squared distance between two of the points (there are at least two).
long long closest_pair(const std::vector<Point> &points);

// n points with coordinates in [-range, range], the same ones for the same seed.
inline std::vector<Point> random_points(int n, long long range, unsigned long long seed) {
  std::vector<Point> points;
  points.reserve(n);
  auto next = [&seed]() {
    seed += 0x9E3779B97F4A7C15ULL;
    unsigned long long z = seed;
    z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ULL;
    z = (z ^ (z >> 27)) * 0x94D049BB133111EBULL;
    return z ^ (z >> 31);
  };
  const unsigned long long span = 2 * static_cast<unsigned long long>(range) + 1;
  for (int i = 0; i < n; i++) {
    const int x = static_cast<int>(static_cast<long long>(next() % span) - range);
    const int y = static_cast<int>(static_cast<long long>(next() % span) - range);
    points.push_back({x, y});
  }
  return points;
}

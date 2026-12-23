#pragma once
#include <iostream>
#include <vector>

// A trail of the given length (at least 1) between huts u and v.
struct Trail {
  int u;
  int v;
  int length;
};

// For each hut 0..n-1, the sum of its distances along the trails to all the other huts. The
// n - 1 trails form a tree.
std::vector<long long> distance_sums(int n, const std::vector<Trail> &trails);

// Prints the numbers on one line, separated by spaces.
inline void print_sums(const std::vector<long long> &xs) {
  for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
  std::cout << "\n";
}

// Prints the smallest and largest sums, and the sums of the first and last huts.
inline void print_summary(const std::vector<long long> &xs) {
  long long lo = xs[0], hi = xs[0];
  for (const long long x : xs) {
    lo = x < lo ? x : lo;
    hi = x > hi ? x : hi;
  }
  std::cout << lo << " " << hi << " " << xs.front() << " " << xs.back() << "\n";
}

#pragma once
#include <iostream>
#include <vector>

// A trail of the given length (at least 1) between huts u and v.
struct Trail {
  int u;
  int v;
  int length;
};

// For each hut i in 0..n-1, the sum over all huts j of hikers[j] * dist(i, j), where dist is
// measured along the trails. The n - 1 trails form a tree.
std::vector<long long> walking_totals(int n, const std::vector<int> &hikers,
                                      const std::vector<Trail> &trails);

// Prints the numbers on one line, separated by spaces.
inline void print_totals(const std::vector<long long> &xs) {
  for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
  std::cout << "\n";
}

// Prints the smallest and largest totals, the totals of the first and last huts, and the sum
// of every total modulo 1000000007.
inline void print_summary(const std::vector<long long> &xs) {
  long long lo = xs[0], hi = xs[0], mix = 0;
  for (const long long x : xs) {
    lo = x < lo ? x : lo;
    hi = x > hi ? x : hi;
    mix = (mix + x % 1000000007) % 1000000007;
  }
  std::cout << lo << " " << hi << " " << xs.front() << " " << xs.back() << " " << mix << "\n";
}

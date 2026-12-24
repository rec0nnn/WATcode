#pragma once
#include <iostream>
#include <vector>

// Package `before` must be installed before package `after`.
struct Dependency {
  int before;
  int after;
};

// An order of all n packages 0..n-1 that installs every package after the ones it needs
// first, or an empty vector if no such order exists.
std::vector<int> install_order(int n, const std::vector<Dependency> &deps);

// For the tests: prints "cycle" if install_order returns nothing, "ok" if it returns a valid
// order, and "not a valid order" otherwise.
inline void report(int n, const std::vector<Dependency> &deps) {
  const std::vector<int> order = install_order(n, deps);
  if (order.empty()) {
    std::cout << "cycle\n";
    return;
  }
  std::vector<int> position(n, -1);
  bool valid = static_cast<int>(order.size()) == n;
  for (std::size_t i = 0; valid && i < order.size(); i++) {
    const int c = order[i];
    if (c < 0 || c >= n || position[c] != -1) {
      valid = false;
    } else {
      position[c] = static_cast<int>(i);
    }
  }
  for (const Dependency &p : deps) {
    if (valid && position[p.before] > position[p.after]) valid = false;
    if (valid && p.before == p.after) valid = false;
  }
  std::cout << (valid ? "ok" : "not a valid order") << "\n";
}

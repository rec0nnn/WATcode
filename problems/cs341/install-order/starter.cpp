#include <queue>
#include <vector>
#include "support.h"

std::vector<int> install_order(int n, const std::vector<Dependency> &deps) {
  // Ignores the dependencies: replace this.
  (void)deps;
  std::vector<int> order;
  for (int c = 0; c < n; c++) order.push_back(c);
  return order;
}

#include <functional>
#include <queue>
#include <vector>
#include "support.h"

long long cheapest_route(const std::vector<std::vector<int>> &cost) {
  // Pays only for the two corners: replace this.
  const std::size_t rows = cost.size(), cols = cost[0].size();
  if (rows == 1 && cols == 1) return cost[0][0];
  return static_cast<long long>(cost[0][0]) + cost[rows - 1][cols - 1];
}

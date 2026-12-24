#include <algorithm>
#include <vector>
#include "support.h"

// A dynamic program that only moves right or down: it misses walks that double back.
long long cheapest_route(const std::vector<std::vector<int>> &cost) {
  const std::size_t rows = cost.size(), cols = cost[0].size();
  std::vector<std::vector<long long>> best(rows, std::vector<long long>(cols, 0));
  for (std::size_t r = 0; r < rows; r++) {
    for (std::size_t c = 0; c < cols; c++) {
      long long before = 0;
      if (r > 0 && c > 0) {
        before = std::min(best[r - 1][c], best[r][c - 1]);
      } else if (r > 0) {
        before = best[r - 1][c];
      } else if (c > 0) {
        before = best[r][c - 1];
      }
      best[r][c] = before + cost[r][c];
    }
  }
  return best[rows - 1][cols - 1];
}

#include <functional>
#include <limits>
#include <queue>
#include <utility>
#include <vector>
#include "support.h"

long long cheapest_route(const std::vector<std::vector<int>> &cost) {
  const int rows = static_cast<int>(cost.size());
  const int cols = static_cast<int>(cost[0].size());
  const long long unseen = std::numeric_limits<long long>::max();
  std::vector<long long> best(static_cast<std::size_t>(rows) * cols, unseen);
  using Entry = std::pair<long long, int>;  // total so far, cell r * cols + c
  std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> frontier;
  best[0] = cost[0][0];
  frontier.push({best[0], 0});
  const int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  while (!frontier.empty()) {
    const auto [total, cell] = frontier.top();
    frontier.pop();
    if (total > best[cell]) continue;  // an older, dearer entry for this cell
    const int r = cell / cols, c = cell % cols;
    if (r == rows - 1 && c == cols - 1) return total;
    for (int k = 0; k < 4; k++) {
      const int nr = r + dr[k], nc = c + dc[k];
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const long long next = total + cost[nr][nc];
      const int id = nr * cols + nc;
      if (next < best[id]) {
        best[id] = next;
        frontier.push({next, id});
      }
    }
  }
  return best[static_cast<std::size_t>(rows) * cols - 1];
}

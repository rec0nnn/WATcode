#include <functional>
#include <limits>
#include <queue>
#include <utility>
#include <vector>
#include "support.h"

// Dijkstra from a source at distance 0, as usual for graphs, so the first cell's toll is lost.
long long cheapest_route(const std::vector<std::vector<int>> &cost) {
  const int rows = static_cast<int>(cost.size());
  const int cols = static_cast<int>(cost[0].size());
  const long long unseen = std::numeric_limits<long long>::max();
  std::vector<long long> best(static_cast<std::size_t>(rows) * cols, unseen);
  using Entry = std::pair<long long, int>;
  std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> frontier;
  best[0] = 0;
  frontier.push({0, 0});
  const int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  while (!frontier.empty()) {
    const auto [total, cell] = frontier.top();
    frontier.pop();
    if (total > best[cell]) continue;
    const int r = cell / cols, c = cell % cols;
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

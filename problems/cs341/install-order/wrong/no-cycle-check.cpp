#include <algorithm>
#include <stack>
#include <utility>
#include <vector>
#include "support.h"

// Reverse DFS finishing order, which is right for a DAG, but it never looks for a back edge,
// so on a cycle it still returns an order (an invalid one).
std::vector<int> install_order(int n, const std::vector<Dependency> &deps) {
  std::vector<std::vector<int>> unlocks(n);
  for (const Dependency &p : deps) unlocks[p.before].push_back(p.after);
  std::vector<bool> seen(n, false);
  std::vector<int> finished;
  for (int start = 0; start < n; start++) {
    if (seen[start]) continue;
    seen[start] = true;
    std::stack<std::pair<int, std::size_t>> path;  // vertex, next neighbour to try
    path.push({start, 0});
    while (!path.empty()) {
      auto &[v, i] = path.top();
      if (i < unlocks[v].size()) {
        const int w = unlocks[v][i++];
        if (!seen[w]) {
          seen[w] = true;
          path.push({w, 0});
        }
      } else {
        finished.push_back(v);
        path.pop();
      }
    }
  }
  std::reverse(finished.begin(), finished.end());
  return finished;
}

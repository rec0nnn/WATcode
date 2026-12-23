#include <queue>
#include <utility>
#include <vector>
#include "support.h"

// Gets the root right, but moves the root with the unweighted rule n - 2 * size(c), as if
// every trail had length 1.
std::vector<long long> distance_sums(int n, const std::vector<Trail> &trails) {
  std::vector<std::vector<std::pair<int, int>>> adj(n);
  for (const Trail &t : trails) {
    adj[t.u].push_back({t.v, t.length});
    adj[t.v].push_back({t.u, t.length});
  }
  std::vector<int> order, parent(n, -1), up(n, 0);
  order.reserve(n);
  std::vector<bool> seen(n, false);
  seen[0] = true;
  order.push_back(0);
  for (std::size_t i = 0; i < order.size(); i++) {
    const int v = order[i];
    for (const auto &[w, len] : adj[v]) {
      if (seen[w]) continue;
      seen[w] = true;
      parent[w] = v;
      up[w] = len;
      order.push_back(w);
    }
  }
  std::vector<long long> size(n, 1), down(n, 0);
  for (int i = n - 1; i > 0; i--) {
    const int v = order[i], p = parent[v];
    size[p] += size[v];
    down[p] += down[v] + size[v] * up[v];
  }
  std::vector<long long> sums(n);
  sums[0] = down[0];
  for (int i = 1; i < n; i++) {
    const int v = order[i];
    sums[v] = sums[parent[v]] + (n - 2 * size[v]);
  }
  return sums;
}

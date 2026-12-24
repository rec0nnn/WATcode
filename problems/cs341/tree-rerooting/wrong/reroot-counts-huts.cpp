#include <utility>
#include <vector>
#include "support.h"

// Gets hut 0 right, but moves the meeting point with the unweighted rule n - 2 * size(v),
// counting huts instead of the hikers in them.
std::vector<long long> walking_totals(int n, const std::vector<int> &hikers,
                                      const std::vector<Trail> &trails) {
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
  std::vector<long long> size(n, 1), below(n), down(n, 0);
  for (int v = 0; v < n; v++) below[v] = hikers[v];
  for (int i = n - 1; i > 0; i--) {
    const int v = order[i], p = parent[v];
    size[p] += size[v];
    below[p] += below[v];
    down[p] += down[v] + below[v] * up[v];
  }
  std::vector<long long> totals(n);
  totals[0] = down[0];
  for (int i = 1; i < n; i++) {
    const int v = order[i];
    totals[v] = totals[parent[v]] + (n - 2 * size[v]) * up[v];
  }
  return totals;
}

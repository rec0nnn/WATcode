#include <utility>
#include <vector>
#include "support.h"

std::vector<long long> walking_totals(int n, const std::vector<int> &hikers,
                                      const std::vector<Trail> &trails) {
  std::vector<std::vector<std::pair<int, int>>> adj(n);  // neighbour, length
  for (const Trail &t : trails) {
    adj[t.u].push_back({t.v, t.length});
    adj[t.v].push_back({t.u, t.length});
  }
  // Breadth-first order from hut 0 (no recursion, so a long path can't overflow the stack),
  // with each hut's parent and the length of the trail up to it.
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
  // Children come after their parents, so a backward pass is a post-order. below[v] is the
  // number of hikers in v's subtree, down[v] their total walk to v.
  std::vector<long long> below(n), down(n, 0);
  long long everyone = 0;
  for (int v = 0; v < n; v++) {
    below[v] = hikers[v];
    everyone += hikers[v];
  }
  for (int i = n - 1; i > 0; i--) {
    const int v = order[i], p = parent[v];
    below[p] += below[v];
    down[p] += down[v] + below[v] * up[v];
  }
  // Moving the meeting point from p to its child v saves up[v] for each of the below[v] hikers
  // in v's subtree and costs up[v] for each of the others.
  std::vector<long long> totals(n);
  totals[0] = down[0];
  for (int i = 1; i < n; i++) {
    const int v = order[i];
    totals[v] = totals[parent[v]] + (everyone - 2 * below[v]) * up[v];
  }
  return totals;
}

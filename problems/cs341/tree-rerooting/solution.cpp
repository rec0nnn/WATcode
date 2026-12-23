#include <queue>
#include <utility>
#include <vector>
#include "support.h"

std::vector<long long> distance_sums(int n, const std::vector<Trail> &trails) {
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
  // Children come after their parents, so a backward pass is a post-order.
  std::vector<long long> size(n, 1), down(n, 0);  // down[v]: distances from v into its subtree
  for (int i = n - 1; i > 0; i--) {
    const int v = order[i], p = parent[v];
    size[p] += size[v];
    down[p] += down[v] + size[v] * up[v];
  }
  // Moving the root from p to its child v brings size[v] huts closer by up[v] and takes the
  // other n - size[v] farther.
  std::vector<long long> sums(n);
  sums[0] = down[0];
  for (int i = 1; i < n; i++) {
    const int v = order[i];
    sums[v] = sums[parent[v]] + (n - 2 * size[v]) * up[v];
  }
  return sums;
}

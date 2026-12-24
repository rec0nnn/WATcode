#include <utility>
#include <vector>
#include "support.h"

// Correct, but walks the whole tree from every hut: O(n^2).
std::vector<long long> walking_totals(int n, const std::vector<int> &hikers,
                                      const std::vector<Trail> &trails) {
  std::vector<std::vector<std::pair<int, int>>> adj(n);
  for (const Trail &t : trails) {
    adj[t.u].push_back({t.v, t.length});
    adj[t.v].push_back({t.u, t.length});
  }
  std::vector<long long> totals(n, 0), dist(n);
  std::vector<int> from(n), stack;
  for (int s = 0; s < n; s++) {
    dist[s] = 0;
    from[s] = -1;
    stack.assign(1, s);
    while (!stack.empty()) {
      const int v = stack.back();
      stack.pop_back();
      totals[s] += dist[v] * hikers[v];
      for (const auto &[w, len] : adj[v]) {
        if (w == from[v]) continue;
        from[w] = v;
        dist[w] = dist[v] + len;
        stack.push_back(w);
      }
    }
  }
  return totals;
}

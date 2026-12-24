#include <utility>
#include <vector>
#include "support.h"

std::vector<long long> walking_totals(int n, const std::vector<int> &hikers,
                                      const std::vector<Trail> &trails) {
  (void)hikers;
  std::vector<std::vector<std::pair<int, int>>> adj(n);  // neighbour, length
  for (const Trail &t : trails) {
    adj[t.u].push_back({t.v, t.length});
    adj[t.v].push_back({t.u, t.length});
  }
  std::vector<long long> totals(n, 0);
  // Write this.
  return totals;
}

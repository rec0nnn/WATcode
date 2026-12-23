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
  std::vector<long long> sums(n, 0);
  // Write this.
  return sums;
}

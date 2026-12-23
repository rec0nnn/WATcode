#include <queue>
#include <vector>
#include "support.h"

std::vector<int> bfs_distances(int n, const std::vector<std::vector<int>> &adj, int source) {
  std::vector<int> dist(n, -1);
  dist[source] = 0;
  // Write the search.
  (void)adj;
  return dist;
}

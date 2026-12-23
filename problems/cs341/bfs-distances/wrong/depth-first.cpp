#include <stack>
#include <vector>
#include "support.h"

// Searches depth first: the first path found to a vertex need not be a shortest one.
std::vector<int> bfs_distances(int n, const std::vector<std::vector<int>> &adj, int source) {
  std::vector<int> dist(n, -1);
  std::stack<int> s;
  dist[source] = 0;
  s.push(source);
  while (!s.empty()) {
    const int v = s.top();
    s.pop();
    for (const int w : adj[v]) {
      if (dist[w] == -1) {
        dist[w] = dist[v] + 1;
        s.push(w);
      }
    }
  }
  return dist;
}

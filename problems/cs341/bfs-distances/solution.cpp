#include <queue>
#include <vector>
#include "support.h"

std::vector<int> bfs_distances(int n, const std::vector<std::vector<int>> &adj, int source) {
  std::vector<int> dist(n, -1);
  std::queue<int> q;
  dist[source] = 0;
  q.push(source);
  while (!q.empty()) {
    const int v = q.front();
    q.pop();
    for (const int w : adj[v]) {
      if (dist[w] == -1) {
        dist[w] = dist[v] + 1;
        q.push(w);
      }
    }
  }
  return dist;
}

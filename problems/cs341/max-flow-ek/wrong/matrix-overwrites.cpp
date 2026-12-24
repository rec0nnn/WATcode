#include <algorithm>
#include <queue>
#include <vector>
#include "support.h"

// Residual capacities in an n by n matrix, but a second pipe between the same two vertices
// overwrites the first instead of adding to it.
long long max_flow(int n, const std::vector<Pipe> &pipes, int source, int sink) {
  std::vector<std::vector<long long>> room(n, std::vector<long long>(n, 0));
  for (const Pipe &p : pipes) room[p.from][p.to] = p.capacity;
  long long total = 0;
  while (true) {
    std::vector<int> parent(n, -1);
    parent[source] = source;
    std::queue<int> q;
    q.push(source);
    while (!q.empty() && parent[sink] == -1) {
      const int v = q.front();
      q.pop();
      for (int w = 0; w < n; w++) {
        if (room[v][w] > 0 && parent[w] == -1) {
          parent[w] = v;
          q.push(w);
        }
      }
    }
    if (parent[sink] == -1) return total;
    long long push = -1;
    for (int v = sink; v != source; v = parent[v]) {
      const long long r = room[parent[v]][v];
      push = push < 0 ? r : std::min(push, r);
    }
    for (int v = sink; v != source; v = parent[v]) {
      room[parent[v]][v] -= push;
      room[v][parent[v]] += push;
    }
    total += push;
  }
}

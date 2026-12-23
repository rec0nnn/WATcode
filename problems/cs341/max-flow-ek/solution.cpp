#include <algorithm>
#include <queue>
#include <vector>
#include "support.h"

long long max_flow(int n, const std::vector<Pipe> &pipes, int source, int sink) {
  // Residual edges: pipe i is edge 2i, and its reverse (capacity 0 at first) is edge 2i + 1.
  std::vector<int> to;
  std::vector<long long> room;
  std::vector<std::vector<int>> out(n);
  for (const Pipe &p : pipes) {
    out[p.from].push_back(static_cast<int>(to.size()));
    to.push_back(p.to);
    room.push_back(p.capacity);
    out[p.to].push_back(static_cast<int>(to.size()));
    to.push_back(p.from);
    room.push_back(0);
  }
  long long total = 0;
  while (true) {
    // Breadth-first search for a shortest path with room left; via[v] is the edge into v.
    std::vector<int> via(n, -1);
    std::vector<bool> reached(n, false);
    std::queue<int> q;
    reached[source] = true;
    q.push(source);
    while (!q.empty() && !reached[sink]) {
      const int v = q.front();
      q.pop();
      for (const int e : out[v]) {
        if (room[e] > 0 && !reached[to[e]]) {
          reached[to[e]] = true;
          via[to[e]] = e;
          q.push(to[e]);
        }
      }
    }
    if (!reached[sink]) return total;
    long long push = room[via[sink]];
    for (int v = sink; v != source; v = to[via[v] ^ 1]) push = std::min(push, room[via[v]]);
    for (int v = sink; v != source; v = to[via[v] ^ 1]) {
      room[via[v]] -= push;
      room[via[v] ^ 1] += push;
    }
    total += push;
  }
}

#include <algorithm>
#include <queue>
#include <vector>
#include "support.h"

// Searches only forward pipes with room left, so flow sent early can never be rerouted.
long long max_flow(int n, const std::vector<Pipe> &pipes, int source, int sink) {
  std::vector<long long> room;
  std::vector<std::vector<int>> out(n);
  for (std::size_t i = 0; i < pipes.size(); i++) {
    out[pipes[i].from].push_back(static_cast<int>(i));
    room.push_back(pipes[i].capacity);
  }
  long long total = 0;
  while (true) {
    std::vector<int> via(n, -1);
    std::vector<bool> reached(n, false);
    std::queue<int> q;
    reached[source] = true;
    q.push(source);
    while (!q.empty() && !reached[sink]) {
      const int v = q.front();
      q.pop();
      for (const int e : out[v]) {
        const int w = pipes[e].to;
        if (room[e] > 0 && !reached[w]) {
          reached[w] = true;
          via[w] = e;
          q.push(w);
        }
      }
    }
    if (!reached[sink]) return total;
    long long push = room[via[sink]];
    for (int v = sink; v != source; v = pipes[via[v]].from) push = std::min(push, room[via[v]]);
    for (int v = sink; v != source; v = pipes[via[v]].from) room[via[v]] -= push;
    total += push;
  }
}

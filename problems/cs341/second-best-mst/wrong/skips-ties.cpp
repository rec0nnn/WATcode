#include <algorithm>
#include <limits>
#include <numeric>
#include <queue>
#include <utility>
#include <vector>
#include "support.h"

static int find_root(std::vector<int> &parent, int x) {
  while (parent[x] != x) x = parent[x] = parent[parent[x]];
  return x;
}

long long second_best_mst(int n, const std::vector<Road> &roads) {
  const int m = static_cast<int>(roads.size());
  if (m == n - 1) return -1;  // a connected graph with n - 1 edges is a tree

  // Kruskal's algorithm.
  std::vector<int> order(m);
  std::iota(order.begin(), order.end(), 0);
  std::sort(order.begin(), order.end(),
            [&roads](int a, int b) { return roads[a].cost < roads[b].cost; });
  std::vector<int> parent(n);
  std::iota(parent.begin(), parent.end(), 0);
  std::vector<bool> inTree(m, false);
  std::vector<std::vector<std::pair<int, int>>> tree(n);  // neighbour, cost
  long long mst = 0;
  for (const int i : order) {
    const int a = find_root(parent, roads[i].u), b = find_root(parent, roads[i].v);
    if (a == b) continue;
    parent[a] = b;
    inTree[i] = true;
    mst += roads[i].cost;
    tree[roads[i].u].push_back({roads[i].v, roads[i].cost});
    tree[roads[i].v].push_back({roads[i].u, roads[i].cost});
  }

  // Root the tree at 0 with a breadth-first search (no recursion), then build the tables:
  // up[k][v] is v's 2^k-th ancestor and dear[k][v] the dearest road on the way to it.
  int levels = 1;
  while ((1 << levels) < n) levels++;
  std::vector<std::vector<int>> up(levels, std::vector<int>(n, 0));
  std::vector<std::vector<int>> dear(levels, std::vector<int>(n, 0));
  std::vector<int> depth(n, -1);
  std::queue<int> q;
  depth[0] = 0;
  q.push(0);
  while (!q.empty()) {
    const int v = q.front();
    q.pop();
    for (const auto &[w, c] : tree[v]) {
      if (depth[w] != -1) continue;
      depth[w] = depth[v] + 1;
      up[0][w] = v;
      dear[0][w] = c;
      q.push(w);
    }
  }
  for (int k = 1; k < levels; k++) {
    for (int v = 0; v < n; v++) {
      const int mid = up[k - 1][v];
      up[k][v] = up[k - 1][mid];
      dear[k][v] = std::max(dear[k - 1][v], dear[k - 1][mid]);
    }
  }
  // The dearest road on the tree path between a and b.
  auto dearest = [&](int a, int b) {
    int best = 0;
    if (depth[a] < depth[b]) std::swap(a, b);
    for (int k = levels - 1; k >= 0; k--) {
      if (depth[a] - (1 << k) >= depth[b]) {
        best = std::max(best, dear[k][a]);
        a = up[k][a];
      }
    }
    if (a == b) return best;
    for (int k = levels - 1; k >= 0; k--) {
      if (up[k][a] != up[k][b]) {
        best = std::max({best, dear[k][a], dear[k][b]});
        a = up[k][a];
        b = up[k][b];
      }
    }
    return std::max({best, dear[0][a], dear[0][b]});
  };

  // Skips swaps that cost nothing extra, as if the answer had to cost more than the MST. When
  // the MST is not unique, another tree costs the same.
  long long answer = std::numeric_limits<long long>::max();
  for (int i = 0; i < m; i++) {
    if (inTree[i]) continue;
    const int dropped = dearest(roads[i].u, roads[i].v);
    if (roads[i].cost == dropped) continue;
    answer = std::min(answer, mst + roads[i].cost - dropped);
  }
  return answer == std::numeric_limits<long long>::max() ? -1 : answer;
}

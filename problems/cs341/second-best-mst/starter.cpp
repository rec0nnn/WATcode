#include <algorithm>
#include <numeric>
#include <vector>
#include "support.h"

// Union-find with path halving, for Kruskal's algorithm.
static int find_root(std::vector<int> &parent, int x) {
  while (parent[x] != x) x = parent[x] = parent[parent[x]];
  return x;
}

long long second_best_mst(int n, const std::vector<Road> &roads) {
  // Finds the MST with Kruskal's algorithm; finding the second best is still to do.
  std::vector<int> order(roads.size());
  std::iota(order.begin(), order.end(), 0);
  std::sort(order.begin(), order.end(),
            [&roads](int a, int b) { return roads[a].cost < roads[b].cost; });
  std::vector<int> parent(n);
  std::iota(parent.begin(), parent.end(), 0);
  long long mst = 0;
  for (const int i : order) {
    const int a = find_root(parent, roads[i].u), b = find_root(parent, roads[i].v);
    if (a != b) {
      parent[a] = b;
      mst += roads[i].cost;
    }
  }
  return mst;
}

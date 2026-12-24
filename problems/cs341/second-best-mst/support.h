#pragma once
#include <vector>

// An undirected road between towns u and v (u != v).
struct Road {
  int u;
  int v;
  int cost;
};

// The total cost of the cheapest spanning tree that is not the minimum spanning tree you would
// pick, or -1 if the roads form only one spanning tree. Towns are 0..n-1 and all connected.
long long second_best_mst(int n, const std::vector<Road> &roads);

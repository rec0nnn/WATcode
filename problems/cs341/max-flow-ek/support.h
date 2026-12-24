#pragma once
#include <vector>

// A directed edge that can carry up to `capacity` units of flow from `from` to `to`.
struct Pipe {
  int from;
  int to;
  long long capacity;
};

// The value of a maximum flow from source to sink in the network on vertices 0..n-1.
long long max_flow(int n, const std::vector<Pipe> &pipes, int source, int sink);

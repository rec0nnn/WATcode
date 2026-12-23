#pragma once
#include <iostream>
#include <utility>
#include <vector>

// The number of edges on a shortest path from source to each vertex 0..n-1, or -1 for a
// vertex that source cannot reach. adj[v] lists the neighbours of v; the graph is undirected,
// so each edge appears in the lists of both of its ends.
std::vector<int> bfs_distances(int n, const std::vector<std::vector<int>> &adj, int source);

// The adjacency lists of an undirected graph on vertices 0..n-1 with the given edges.
inline std::vector<std::vector<int>> undirected(int n,
                                                const std::vector<std::pair<int, int>> &edges) {
  std::vector<std::vector<int>> adj(n);
  for (const auto &[a, b] : edges) {
    adj[a].push_back(b);
    adj[b].push_back(a);
  }
  return adj;
}

// Prints the numbers on one line, separated by spaces.
inline void print_ints(const std::vector<int> &xs) {
  for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
  std::cout << "\n";
}

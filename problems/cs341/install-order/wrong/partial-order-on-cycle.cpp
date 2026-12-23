#include <queue>
#include <vector>
#include "support.h"

// Kahn's algorithm, but it returns whatever it placed even when a cycle stopped it early.
std::vector<int> install_order(int n, const std::vector<Dependency> &deps) {
  std::vector<std::vector<int>> unlocks(n);
  std::vector<int> waiting(n, 0);
  for (const Dependency &p : deps) {
    unlocks[p.before].push_back(p.after);
    waiting[p.after]++;
  }
  std::queue<int> ready;
  for (int c = 0; c < n; c++) {
    if (waiting[c] == 0) ready.push(c);
  }
  std::vector<int> order;
  while (!ready.empty()) {
    const int c = ready.front();
    ready.pop();
    order.push_back(c);
    for (const int next : unlocks[c]) {
      if (--waiting[next] == 0) ready.push(next);
    }
  }
  return order;
}

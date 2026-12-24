#include <vector>
#include "support.h"

// Uses the parent formula for a heap stored from index 1, so every right child is compared
// with the wrong node.
int first_heap_violation(const std::vector<int> &a) {
  const int n = static_cast<int>(a.size());
  for (int i = 1; i < n; i++) {
    if (a[i] > a[i / 2]) return i;
  }
  return -1;
}

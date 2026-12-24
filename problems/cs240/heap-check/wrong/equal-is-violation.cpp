#include <vector>
#include "support.h"

// Treats a child equal to its parent as breaking the heap.
int first_heap_violation(const std::vector<int> &a) {
  const int n = static_cast<int>(a.size());
  for (int i = 1; i < n; i++) {
    if (a[i] >= a[(i - 1) / 2]) return i;
  }
  return -1;
}

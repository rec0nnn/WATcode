#include <utility>
#include <vector>
#include "support.h"

// Selection sort stopped after k rounds: correct, but O(nk), which is quadratic for a k in
// the middle.
int kth_smallest(std::vector<int> values, int k) {
  const int n = static_cast<int>(values.size());
  for (int round = 0; round < k; round++) {
    int smallest = round;
    for (int i = round + 1; i < n; i++) {
      if (values[i] < values[smallest]) smallest = i;
    }
    std::swap(values[round], values[smallest]);
  }
  return values[k - 1];
}

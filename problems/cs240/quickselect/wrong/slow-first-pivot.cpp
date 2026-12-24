#include <utility>
#include <vector>
#include "support.h"

// Quickselect that always pivots on the first value and splits two ways. It is fast on
// shuffled input but quadratic on sorted input or many equal values.
int kth_smallest(std::vector<int> values, int k) {
  int lo = 0, hi = static_cast<int>(values.size()) - 1;
  const int want = k - 1;
  while (lo < hi) {
    const int pivot = values[lo];
    int last_small = lo;  // values[lo + 1 .. last_small] are < pivot
    for (int i = lo + 1; i <= hi; i++) {
      if (values[i] < pivot) std::swap(values[++last_small], values[i]);
    }
    std::swap(values[lo], values[last_small]);
    if (want == last_small) return values[want];
    if (want < last_small) {
      hi = last_small - 1;
    } else {
      lo = last_small + 1;
    }
  }
  return values[lo];
}

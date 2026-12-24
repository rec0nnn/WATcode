#include <cstdint>
#include <utility>
#include <vector>
#include "support.h"

int kth_smallest(std::vector<int> values, int k) {
  // A fixed seed keeps runs repeatable; the input can't adapt to it, so the pivots behave as
  // random ones would.
  std::uint64_t seed = 0x9E3779B97F4A7C15ULL;
  int lo = 0, hi = static_cast<int>(values.size());  // the answer is in values[lo, hi)
  int want = k - 1;                                   // its index in sorted order
  while (hi - lo > 1) {
    seed ^= seed << 13;
    seed ^= seed >> 7;
    seed ^= seed << 17;
    const int pivot = values[lo + static_cast<int>(seed % static_cast<std::uint64_t>(hi - lo))];
    // Three-way partition: [lo, lt) < pivot, [lt, i) == pivot, [gt, hi) > pivot.
    int lt = lo, i = lo, gt = hi;
    while (i < gt) {
      if (values[i] < pivot) {
        std::swap(values[lt++], values[i++]);
      } else if (values[i] > pivot) {
        std::swap(values[i], values[--gt]);
      } else {
        i++;
      }
    }
    if (want < lt) {
      hi = lt;
    } else if (want >= gt) {
      lo = gt;
    } else {
      return pivot;
    }
  }
  return values[lo];
}

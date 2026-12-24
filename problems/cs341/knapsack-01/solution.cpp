#include <algorithm>
#include <vector>
#include "support.h"

long long best_value(int capacity, const std::vector<Item> &items) {
  // best[w]: the best value of the items so far with total weight at most w.
  std::vector<long long> best(capacity + 1, 0);
  for (const Item &item : items) {
    // Downwards, so best[w - weight] still excludes this item.
    for (int w = capacity; w >= item.weight; w--) {
      best[w] = std::max(best[w], best[w - item.weight] + item.value);
    }
  }
  return best[capacity];
}

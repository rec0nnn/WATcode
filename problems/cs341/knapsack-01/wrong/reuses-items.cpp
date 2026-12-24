#include <algorithm>
#include <vector>
#include "support.h"

// Runs w upwards, so best[w - weight] may already include this item: items get reused.
long long best_value(int capacity, const std::vector<Item> &items) {
  std::vector<long long> best(capacity + 1, 0);
  for (const Item &item : items) {
    for (int w = item.weight; w <= capacity; w++) {
      best[w] = std::max(best[w], best[w - item.weight] + item.value);
    }
  }
  return best[capacity];
}

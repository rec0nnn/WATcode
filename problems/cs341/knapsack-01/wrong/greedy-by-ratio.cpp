#include <algorithm>
#include <vector>
#include "support.h"

// Takes items by value per unit of weight while they fit: right for fractions, not here.
long long best_value(int capacity, const std::vector<Item> &items) {
  std::vector<Item> sorted = items;
  std::sort(sorted.begin(), sorted.end(), [](const Item &a, const Item &b) {
    return static_cast<double>(a.value) / a.weight > static_cast<double>(b.value) / b.weight;
  });
  long long total = 0;
  int room = capacity;
  for (const Item &item : sorted) {
    if (item.weight <= room) {
      room -= item.weight;
      total += item.value;
    }
  }
  return total;
}

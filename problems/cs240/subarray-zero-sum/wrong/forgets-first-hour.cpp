#include <unordered_map>
#include <vector>
#include "support.h"

// Matches running totals with each other but never records the total of 0 before the first
// hour, so it misses every balanced stretch that starts at hour 0.
long long balanced_stretches(const std::vector<int> &change) {
  std::unordered_map<long long, int> seen;
  seen.reserve(change.size() * 2 + 1);
  long long total = 0, count = 0;
  for (int c : change) {
    total += c;
    count += seen[total]++;
  }
  return count;
}

#include <unordered_map>
#include <vector>
#include "support.h"

// A stretch i..j is balanced exactly when the running totals before hour i and after hour j
// are equal. Count, for each running total, how many earlier totals had the same value. The
// totals reach 10^15, so they need 64 bits.
long long balanced_stretches(const std::vector<int> &change) {
  std::unordered_map<long long, int> seen;
  seen.reserve(change.size() * 2 + 1);
  seen[0] = 1;  // the total before the first hour
  long long total = 0, count = 0;
  for (int c : change) {
    total += c;
    count += seen[total]++;
  }
  return count;
}

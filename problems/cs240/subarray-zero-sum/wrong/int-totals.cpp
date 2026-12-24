#include <cstdint>
#include <unordered_map>
#include <vector>
#include "support.h"

// Keeps the running total in 32 bits. Totals past about 2 * 10^9 wrap around, so different
// totals can look equal.
long long balanced_stretches(const std::vector<int> &change) {
  std::unordered_map<std::int32_t, int> seen;
  seen.reserve(change.size() * 2 + 1);
  seen[0] = 1;
  std::uint32_t total = 0;
  long long count = 0;
  for (int c : change) {
    total += static_cast<std::uint32_t>(c);
    count += seen[static_cast<std::int32_t>(total)]++;
  }
  return count;
}

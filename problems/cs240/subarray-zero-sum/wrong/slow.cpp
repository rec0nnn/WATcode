#include <vector>
#include "support.h"

// Tries every start and extends the stretch one hour at a time: correct, but quadratic.
long long balanced_stretches(const std::vector<int> &change) {
  const std::size_t n = change.size();
  long long count = 0;
  for (std::size_t i = 0; i < n; i++) {
    long long total = 0;
    for (std::size_t j = i; j < n; j++) {
      total += change[j];
      if (total == 0) count++;
    }
  }
  return count;
}

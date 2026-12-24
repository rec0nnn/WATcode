#include <vector>
#include "support.h"

long long balanced_stretches(const std::vector<int> &change) {
  // Counts only the single hours with no change: replace this.
  long long count = 0;
  for (int c : change) {
    if (c == 0) count++;
  }
  return count;
}

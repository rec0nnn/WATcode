#include <string>
#include <vector>
#include "support.h"

// Tries every border length from the longest down, comparing characters directly: correct,
// but quadratic on patterns with long borders.
std::vector<int> failure_array(const std::string &p) {
  const int m = static_cast<int>(p.size());
  std::vector<int> f(m, 0);
  for (int j = 1; j < m; j++) {
    for (int len = j; len > 0; len--) {
      if (p.compare(0, len, p, j - len + 1, len) == 0) {
        f[j] = len;
        break;
      }
    }
  }
  return f;
}

#include <string>
#include <vector>
#include "support.h"

// On a mismatch it starts over from the beginning of the pattern instead of falling back to
// the next shorter border.
std::vector<int> failure_array(const std::string &p) {
  const int m = static_cast<int>(p.size());
  std::vector<int> f(m, 0);
  int k = 0;
  for (int j = 1; j < m; j++) {
    if (p[j] != p[k]) k = 0;
    if (p[j] == p[k]) k++;
    f[j] = k;
  }
  return f;
}

#include <string>
#include <vector>
#include "support.h"

std::vector<int> failure_array(const std::string &p) {
  const int m = static_cast<int>(p.size());
  std::vector<int> f(m, 0);
  int k = 0;  // the length of the current border of p[0..j-1]
  for (int j = 1; j < m; j++) {
    while (k > 0 && p[j] != p[k]) k = f[k - 1];
    if (p[j] == p[k]) k++;
    f[j] = k;
  }
  return f;
}

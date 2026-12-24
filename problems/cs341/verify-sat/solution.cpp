#include <cstdlib>
#include <vector>
#include "support.h"

static bool holds(int literal, const std::vector<bool> &value) {
  const bool v = value[std::abs(literal)];
  return literal > 0 ? v : !v;
}

int first_false_clause(const std::vector<Clause> &formula, const std::vector<bool> &value) {
  for (std::size_t i = 0; i < formula.size(); i++) {
    bool satisfied = false;
    for (const int literal : formula[i]) {
      if (holds(literal, value)) {
        satisfied = true;
        break;
      }
    }
    if (!satisfied) return static_cast<int>(i);
  }
  return -1;
}

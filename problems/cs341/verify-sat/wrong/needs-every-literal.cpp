#include <cstdlib>
#include <vector>
#include "support.h"

static bool holds(int literal, const std::vector<bool> &value) {
  const bool v = value[std::abs(literal)];
  return literal > 0 ? v : !v;
}

// Reads a clause as "and" instead of "or": one false literal makes the clause false.
int first_false_clause(const std::vector<Clause> &formula, const std::vector<bool> &value) {
  for (std::size_t i = 0; i < formula.size(); i++) {
    for (const int literal : formula[i]) {
      if (!holds(literal, value)) return static_cast<int>(i);
    }
  }
  return -1;
}

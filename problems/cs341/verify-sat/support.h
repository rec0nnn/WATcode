#pragma once
#include <vector>

// A clause is a list of literals: k stands for the variable x_k and -k for its negation
// (k >= 1). A formula is a list of clauses, all of which must hold.
using Clause = std::vector<int>;

// The index of the first clause that the assignment makes false, or -1 if it makes every
// clause true. value[k] is the value of x_k; value[0] is unused.
int first_false_clause(const std::vector<Clause> &formula, const std::vector<bool> &value);

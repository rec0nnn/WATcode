#pragma once
#include <vector>

// The smallest index i > 0 with a[i] greater than its parent a[(i - 1) / 2], or -1 if there
// is none (a is a max-heap).
int first_heap_violation(const std::vector<int> &a);

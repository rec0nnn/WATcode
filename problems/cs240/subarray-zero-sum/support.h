#pragma once
#include <vector>

// How many pairs i <= j have change[i] + ... + change[j] == 0.
long long balanced_stretches(const std::vector<int> &change);

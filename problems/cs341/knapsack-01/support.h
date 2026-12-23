#pragma once
#include <vector>

struct Item {
  int weight;        // at least 1
  long long value;   // at least 0
};

// The largest total value of a set of the items whose total weight is at most capacity,
// taking each item at most once.
long long best_value(int capacity, const std::vector<Item> &items);

#include <string>
#include <vector>
#include "support.h"

std::vector<std::vector<std::string>> anagram_groups(const std::vector<std::string> &words) {
  // Every word in a group of its own: not grouped yet.
  std::vector<std::vector<std::string>> groups;
  for (const auto &w : words) groups.push_back({w});
  return groups;
}

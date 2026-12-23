#include <algorithm>
#include <map>
#include <string>
#include <vector>
#include "support.h"

// Sorts the letters as they are, so "Opts" and "tops" get different keys.
std::vector<std::vector<std::string>> anagram_groups(const std::vector<std::string> &words) {
  std::map<std::string, std::size_t> index;
  std::vector<std::vector<std::string>> groups;
  for (const auto &w : words) {
    std::string key = w;
    std::sort(key.begin(), key.end());
    const auto [it, added] = index.try_emplace(key, groups.size());
    if (added) groups.emplace_back();
    groups[it->second].push_back(w);
  }
  return groups;
}

#include <algorithm>
#include <cctype>
#include <map>
#include <string>
#include <vector>
#include "support.h"

namespace {

std::string signature(const std::string &word) {
  std::string key;
  for (char c : word) key += static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
  std::sort(key.begin(), key.end());
  return key;
}

}  // namespace

// Returns the groups in the map's order (sorted by key), not first-seen order.
std::vector<std::vector<std::string>> anagram_groups(const std::vector<std::string> &words) {
  std::map<std::string, std::vector<std::string>> by_key;
  for (const auto &w : words) by_key[signature(w)].push_back(w);
  std::vector<std::vector<std::string>> groups;
  for (const auto &[key, group] : by_key) groups.push_back(group);
  return groups;
}

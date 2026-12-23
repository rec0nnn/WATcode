#include <algorithm>
#include <cctype>
#include <map>
#include <string>
#include <vector>
#include "support.h"

namespace {

// The sorted, lower-cased letters: equal for exactly the words that are anagrams.
std::string signature(const std::string &word) {
  std::string key;
  for (char c : word) key += static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
  std::sort(key.begin(), key.end());
  return key;
}

}  // namespace

std::vector<std::vector<std::string>> anagram_groups(const std::vector<std::string> &words) {
  // The map finds a word's group; the groups vector keeps them in first-seen order.
  std::map<std::string, std::size_t> index;
  std::vector<std::vector<std::string>> groups;
  for (const auto &w : words) {
    const auto [it, added] = index.try_emplace(signature(w), groups.size());
    if (added) groups.emplace_back();
    groups[it->second].push_back(w);
  }
  return groups;
}

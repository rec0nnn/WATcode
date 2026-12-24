#include <string>
#include <vector>
#include "support.h"

std::vector<std::vector<std::string>> autocomplete(const std::vector<std::string> &words,
                                                   const std::vector<std::string> &prefixes) {
  // No suggestions yet: build a trie from words and replace this.
  (void)words;
  return std::vector<std::vector<std::string>>(prefixes.size());
}

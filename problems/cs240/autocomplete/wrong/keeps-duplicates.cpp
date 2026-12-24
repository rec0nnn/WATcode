#include <algorithm>
#include <string>
#include <vector>
#include "support.h"

// Sorts the dictionary and takes the next three words from the first match, but never
// removes repeated words, so a word listed twice is suggested twice.
std::vector<std::vector<std::string>> autocomplete(const std::vector<std::string> &words,
                                                   const std::vector<std::string> &prefixes) {
  std::vector<std::string> sorted = words;
  std::sort(sorted.begin(), sorted.end());
  std::vector<std::vector<std::string>> answers;
  for (const std::string &p : prefixes) {
    std::vector<std::string> out;
    auto it = std::lower_bound(sorted.begin(), sorted.end(), p);
    for (; it != sorted.end() && out.size() < 3; ++it) {
      if (it->compare(0, p.size(), p) != 0) break;
      out.push_back(*it);
    }
    answers.push_back(out);
  }
  return answers;
}

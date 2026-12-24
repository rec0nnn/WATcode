#include <algorithm>
#include <string>
#include <vector>
#include "support.h"

// Suggests the first three matching words in the order the dictionary lists them, not in
// alphabetical order.
std::vector<std::vector<std::string>> autocomplete(const std::vector<std::string> &words,
                                                   const std::vector<std::string> &prefixes) {
  std::vector<std::vector<std::string>> answers;
  for (const std::string &p : prefixes) {
    std::vector<std::string> out;
    for (const std::string &w : words) {
      if (out.size() == 3) break;
      if (w.compare(0, p.size(), p) == 0 && std::find(out.begin(), out.end(), w) == out.end()) {
        out.push_back(w);
      }
    }
    answers.push_back(out);
  }
  return answers;
}

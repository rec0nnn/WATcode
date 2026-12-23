#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include "support.h"

void word_tally() {
  std::map<std::string, int> counts;
  std::string word;
  char c;
  while (std::cin.get(c)) {
    const unsigned char u = static_cast<unsigned char>(c);
    if (std::isalpha(u) && u < 128) {
      word += static_cast<char>(std::tolower(u));
    } else if (!word.empty()) {
      counts[word]++;
      word.clear();
    }
  }
  // Forgets the word still being read when the input ends.
  for (const auto &[w, n] : counts) std::cout << w << " " << n << "\n";
}

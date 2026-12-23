#include <iostream>
#include <map>
#include <string>
#include "support.h"

void word_tally() {
  std::map<std::string, int> counts;
  std::string word;
  // Splits on whitespace only, and keeps case and punctuation: not quite right yet.
  while (std::cin >> word) counts[word]++;
  for (const auto &[w, n] : counts) std::cout << w << " " << n << "\n";
}

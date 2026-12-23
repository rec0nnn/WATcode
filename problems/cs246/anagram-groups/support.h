#pragma once
#include <iostream>
#include <string>
#include <vector>

// Groups the words that are anagrams of each other (ignoring case). Groups come in the order
// their first word appears; words keep their input order within a group.
std::vector<std::vector<std::string>> anagram_groups(const std::vector<std::string> &words);

// Prints one group per line, its words separated by spaces.
inline void print_groups(const std::vector<std::vector<std::string>> &groups) {
  for (const auto &g : groups) {
    for (std::size_t i = 0; i < g.size(); i++) std::cout << (i == 0 ? "" : " ") << g[i];
    std::cout << "\n";
  }
}

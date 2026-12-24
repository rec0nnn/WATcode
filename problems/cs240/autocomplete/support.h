#pragma once
#include <iostream>
#include <string>
#include <vector>

// For each prefix, up to three distinct words from words that start with it, alphabetically.
std::vector<std::vector<std::string>> autocomplete(const std::vector<std::string> &words,
                                                   const std::vector<std::string> &prefixes);

// Prints one line per prefix: its suggestions separated by spaces, or "-" if there are none.
inline void print_suggestions(const std::vector<std::vector<std::string>> &lists) {
  for (const auto &list : lists) {
    if (list.empty()) std::cout << "-";
    for (std::size_t i = 0; i < list.size(); i++) std::cout << (i ? " " : "") << list[i];
    std::cout << "\n";
  }
}

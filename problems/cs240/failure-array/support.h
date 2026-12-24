#pragma once
#include <iostream>
#include <string>
#include <vector>

// F[j] is the length of the longest proper prefix of p[0..j] that is also its suffix.
std::vector<int> failure_array(const std::string &p);

// Prints the values separated by spaces, then a newline.
inline void print_ints(const std::vector<int> &values) {
  for (std::size_t i = 0; i < values.size(); i++) std::cout << (i ? " " : "") << values[i];
  std::cout << "\n";
}

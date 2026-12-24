#pragma once
#include <iostream>
#include <string>
#include <vector>

struct Decoded {
  std::string text;  // the decoded characters
  int leftover;      // bits at the end that don't complete a codeword
};

// Decodes the first bit_count bits of bytes (most significant bit of each byte first) with
// the Huffman tree written in preorder in tree ('*' is an internal node, anything else a leaf).
Decoded huffman_decode(const std::string &tree, const std::vector<unsigned char> &bytes,
                       long long bit_count);

// Prints the text in quotes and the leftover count.
inline void print_decoded(const Decoded &d) {
  std::cout << "\"" << d.text << "\" " << d.leftover << "\n";
}

// Prints the text's length, a checksum of it, and the leftover count, for large tests.
inline void print_decoded_summary(const Decoded &d) {
  unsigned long long hash = 0;
  for (char c : d.text) hash = hash * 131 + static_cast<unsigned char>(c);
  std::cout << d.text.size() << " " << hash << " " << d.leftover << "\n";
}

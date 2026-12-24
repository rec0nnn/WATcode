#include <array>
#include <string>
#include <vector>
#include "support.h"

namespace {

struct TreeNode {
  std::array<int, 2> child{-1, -1};  // for bits 0 and 1; both -1 at a leaf
  char symbol = 0;
};

// Builds the subtree that starts at tree[pos] and returns its index; pos moves past it.
int parse(const std::string &tree, std::size_t &pos, std::vector<TreeNode> &nodes) {
  const int me = static_cast<int>(nodes.size());
  nodes.emplace_back();
  const char c = tree[pos++];
  if (c != '*') {
    nodes[me].symbol = c;
    return me;
  }
  const int zero = parse(tree, pos, nodes);
  const int one = parse(tree, pos, nodes);
  nodes[me].child = {zero, one};
  return me;
}

}  // namespace

Decoded huffman_decode(const std::string &tree, const std::vector<unsigned char> &bytes,
                       long long bit_count) {
  std::vector<TreeNode> nodes;
  std::size_t pos = 0;
  const int root = parse(tree, pos, nodes);
  Decoded out{"", 0};
  int at = root;
  int pending = 0;  // bits read since the last leaf
  for (long long i = 0; i < bit_count; i++) {
    const int bit = (bytes[i / 8] >> (7 - i % 8)) & 1;
    at = nodes[at].child[bit];
    pending++;
    if (nodes[at].child[0] < 0) {
      out.text += nodes[at].symbol;
      at = root;
      pending = 0;
    }
  }
  out.leftover = pending;
  return out;
}

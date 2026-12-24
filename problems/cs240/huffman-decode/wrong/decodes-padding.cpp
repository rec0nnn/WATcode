#include <array>
#include <string>
#include <vector>
#include "support.h"

// Decodes every bit of every byte, so the padding at the end of the last byte is read as part
// of the stream.
namespace {

struct TreeNode {
  std::array<int, 2> child{-1, -1};
  char symbol = 0;
};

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
  (void)bit_count;
  std::vector<TreeNode> nodes;
  std::size_t pos = 0;
  const int root = parse(tree, pos, nodes);
  Decoded out{"", 0};
  int at = root;
  int pending = 0;
  for (unsigned char byte : bytes) {
    for (int b = 7; b >= 0; b--) {
      at = nodes[at].child[(byte >> b) & 1];
      pending++;
      if (nodes[at].child[0] < 0) {
        out.text += nodes[at].symbol;
        at = root;
        pending = 0;
      }
    }
  }
  out.leftover = pending;
  return out;
}

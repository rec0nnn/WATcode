#include <array>
#include <string>
#include <utility>
#include <vector>
#include "support.h"

namespace {

struct TrieNode {
  std::array<int, 26> child;  // index into the node list, or -1
  bool ends = false;          // a dictionary word ends here
  TrieNode() { child.fill(-1); }
};

// Collects up to three words below node in alphabetical order. word holds the path so far.
void collect(const std::vector<TrieNode> &trie, int node, std::string &word,
             std::vector<std::string> &out) {
  if (trie[node].ends) out.push_back(word);
  for (int c = 0; c < 26 && out.size() < 3; c++) {
    const int next = trie[node].child[c];
    if (next < 0) continue;
    word.push_back(static_cast<char>('a' + c));
    collect(trie, next, word, out);
    word.pop_back();
  }
}

}  // namespace

std::vector<std::vector<std::string>> autocomplete(const std::vector<std::string> &words,
                                                   const std::vector<std::string> &prefixes) {
  std::vector<TrieNode> trie(1);
  for (const std::string &w : words) {
    int node = 0;
    for (char ch : w) {
      const int c = ch - 'a';
      if (trie[node].child[c] < 0) {
        trie[node].child[c] = static_cast<int>(trie.size());
        trie.emplace_back();
      }
      node = trie[node].child[c];
    }
    trie[node].ends = true;
  }
  std::vector<std::vector<std::string>> answers;
  answers.reserve(prefixes.size());
  for (const std::string &p : prefixes) {
    std::vector<std::string> out;
    int node = 0;
    for (char ch : p) {
      node = trie[node].child[ch - 'a'];
      if (node < 0) break;
    }
    if (node >= 0) {
      std::string word = p;
      collect(trie, node, word, out);
    }
    answers.push_back(std::move(out));
  }
  return answers;
}

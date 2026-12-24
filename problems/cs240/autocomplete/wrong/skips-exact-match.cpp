#include <array>
#include <string>
#include <vector>
#include "support.h"

// Starts collecting at the children of the prefix's node, so a word equal to the prefix is
// never suggested.
namespace {

struct TrieNode {
  std::array<int, 26> child;
  bool ends = false;
  TrieNode() { child.fill(-1); }
};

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
  for (const std::string &p : prefixes) {
    std::vector<std::string> out;
    int node = 0;
    for (char ch : p) {
      node = trie[node].child[ch - 'a'];
      if (node < 0) break;
    }
    if (node >= 0) {
      std::string word = p;
      for (int c = 0; c < 26 && out.size() < 3; c++) {
        const int next = trie[node].child[c];
        if (next < 0) continue;
        word.push_back(static_cast<char>('a' + c));
        collect(trie, next, word, out);
        word.pop_back();
      }
    }
    answers.push_back(out);
  }
  return answers;
}

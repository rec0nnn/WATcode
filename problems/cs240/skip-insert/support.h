#pragma once
#include <iostream>
#include <vector>

// One tower of a skip list. next[l] is the next tower on level l (nullptr at the end), so a
// tower of height h has next.size() == h and appears on levels 0 to h - 1.
struct SkipNode {
  int key;
  std::vector<SkipNode *> next;
};

// head is the sentinel before every key. head.next.size() is the number of levels: it is as
// tall as the tallest tower inserted so far.
struct SkipList {
  SkipNode head{0, {}};
};

// Inserts key with a tower of the given height (1 <= height <= 30). A key already in the
// list leaves it unchanged. Make new towers with new SkipNode{key, ...}.
void skip_insert(SkipList &list, int key, int height);

// Prints each level from the top down as "level: keys...", or "empty" for an empty list.
inline void print_levels(const SkipList &list) {
  if (list.head.next.empty()) std::cout << "empty\n";
  for (int l = static_cast<int>(list.head.next.size()) - 1; l >= 0; l--) {
    std::cout << l << ":";
    for (const SkipNode *p = list.head.next[l]; p; p = p->next[l]) std::cout << " " << p->key;
    std::cout << "\n";
  }
}

// Prints the number of keys on each level from the top down, then a checksum of level 0.
inline void print_level_sizes(const SkipList &list) {
  for (int l = static_cast<int>(list.head.next.size()) - 1; l >= 0; l--) {
    long long count = 0;
    for (const SkipNode *p = list.head.next[l]; p; p = p->next[l]) count++;
    std::cout << count << " ";
  }
  unsigned long long hash = 0;
  if (!list.head.next.empty()) {
    for (const SkipNode *p = list.head.next[0]; p; p = p->next[0]) {
      hash = hash * 1000003 + static_cast<unsigned long long>(static_cast<long long>(p->key));
      hash = hash * 31 + p->next.size();
    }
  }
  std::cout << hash << "\n";
}

inline void free_skip_list(SkipList &list) {
  SkipNode *p = list.head.next.empty() ? nullptr : list.head.next[0];
  while (p) {
    SkipNode *after = p->next[0];
    delete p;
    p = after;
  }
  list.head.next.clear();
}

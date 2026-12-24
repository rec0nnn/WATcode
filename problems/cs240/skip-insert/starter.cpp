#include <vector>
#include "support.h"

void skip_insert(SkipList &list, int key, int height) {
  // Puts every key at the front of level 0 only: replace this.
  (void)height;
  if (list.head.next.empty()) list.head.next.push_back(nullptr);
  list.head.next[0] = new SkipNode{key, {list.head.next[0]}};
}

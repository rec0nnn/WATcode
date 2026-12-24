#include <vector>
#include "support.h"

// Never checks whether the key is already there, so inserting it again adds a second tower.
void skip_insert(SkipList &list, int key, int height) {
  if (static_cast<int>(list.head.next.size()) < height) list.head.next.resize(height, nullptr);
  const int levels = static_cast<int>(list.head.next.size());
  std::vector<SkipNode *> before(levels);
  SkipNode *p = &list.head;
  for (int l = levels - 1; l >= 0; l--) {
    while (p->next[l] && p->next[l]->key < key) p = p->next[l];
    before[l] = p;
  }
  SkipNode *tower = new SkipNode{key, std::vector<SkipNode *>(height, nullptr)};
  for (int l = 0; l < height; l++) {
    tower->next[l] = before[l]->next[l];
    before[l]->next[l] = tower;
  }
}

#include <vector>
#include "support.h"

void skip_insert(SkipList &list, int key, int height) {
  const int levels = static_cast<int>(list.head.next.size());
  // before[l] is the last tower on level l with a key smaller than key. On levels the list
  // doesn't have yet, that is the head.
  std::vector<SkipNode *> before(levels > height ? levels : height, &list.head);
  SkipNode *p = &list.head;
  for (int l = levels - 1; l >= 0; l--) {
    while (p->next[l] && p->next[l]->key < key) p = p->next[l];
    before[l] = p;
  }
  if (levels > 0 && p->next[0] && p->next[0]->key == key) return;  // already there
  if (levels < height) list.head.next.resize(height, nullptr);
  SkipNode *tower = new SkipNode{key, std::vector<SkipNode *>(height, nullptr)};
  for (int l = 0; l < height; l++) {
    tower->next[l] = before[l]->next[l];
    before[l]->next[l] = tower;
  }
}

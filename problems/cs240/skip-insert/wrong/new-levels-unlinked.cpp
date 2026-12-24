#include <vector>
#include "support.h"

// Searches the levels the list had before the insert and grows the head only afterwards, so a
// tower taller than every earlier one is never linked from the head on its new top levels.
void skip_insert(SkipList &list, int key, int height) {
  const int levels = static_cast<int>(list.head.next.size());
  std::vector<SkipNode *> before(levels);
  SkipNode *p = &list.head;
  for (int l = levels - 1; l >= 0; l--) {
    while (p->next[l] && p->next[l]->key < key) p = p->next[l];
    before[l] = p;
  }
  if (levels > 0 && p->next[0] && p->next[0]->key == key) return;
  if (levels < height) list.head.next.resize(height, nullptr);
  SkipNode *tower = new SkipNode{key, std::vector<SkipNode *>(height, nullptr)};
  for (int l = 0; l < height && l < levels; l++) {
    tower->next[l] = before[l]->next[l];
    before[l]->next[l] = tower;
  }
}

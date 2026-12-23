#include "support.h"

// Pushes each copied node on the front, so the copy comes out backwards.
IntList::IntList(const IntList &other) {
  for (Node *n = other.head_; n != nullptr; n = n->next) head_ = new Node{n->value, head_};
  size_ = other.size_;
}

IntList &IntList::operator=(const IntList &other) {
  if (this != &other) {
    clear();
    for (Node *n = other.head_; n != nullptr; n = n->next) push_back(n->value);
  }
  return *this;
}

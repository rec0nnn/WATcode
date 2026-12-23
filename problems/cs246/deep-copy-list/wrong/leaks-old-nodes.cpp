#include "support.h"

IntList::IntList(const IntList &other) {
  Node **tail = &head_;
  for (Node *n = other.head_; n != nullptr; n = n->next) {
    *tail = new Node{n->value, nullptr};
    tail = &(*tail)->next;
  }
  size_ = other.size_;
}

// Builds the new chain but drops the old one without deleting it.
IntList &IntList::operator=(const IntList &other) {
  if (this != &other) {
    head_ = nullptr;
    size_ = 0;
    for (Node *n = other.head_; n != nullptr; n = n->next) push_back(n->value);
  }
  return *this;
}

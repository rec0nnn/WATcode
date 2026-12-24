#include "support.h"

// Walks other's nodes once, appending through a pointer to the last next field, so the copy
// keeps the order and takes linear time.
IntList::IntList(const IntList &other) {
  Node **tail = &head_;
  for (Node *n = other.head_; n != nullptr; n = n->next) {
    *tail = new Node{n->value, nullptr};
    tail = &(*tail)->next;
  }
  size_ = other.size_;
}

// Copy and swap: the copy is built before our old nodes go, so a = a is safe. The old nodes
// leave with the temporary's destructor.
IntList &IntList::operator=(const IntList &other) {
  IntList copy{other};
  Node *h = head_;
  head_ = copy.head_;
  copy.head_ = h;
  std::size_t s = size_;
  size_ = copy.size_;
  copy.size_ = s;
  return *this;
}

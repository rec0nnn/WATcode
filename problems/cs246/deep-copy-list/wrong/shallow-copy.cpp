#include "support.h"

// Copies the head pointer, not the nodes: both lists share and both delete the same nodes.
IntList::IntList(const IntList &other) : head_{other.head_}, size_{other.size_} {}

IntList &IntList::operator=(const IntList &other) {
  if (this != &other) {
    clear();
    for (Node *n = other.head_; n != nullptr; n = n->next) push_back(n->value);
  }
  return *this;
}

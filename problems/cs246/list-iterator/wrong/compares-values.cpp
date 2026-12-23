#include "support.h"

NumberList::Iterator::Iterator(Node *node) : node_{node} {}

int &NumberList::Iterator::operator*() const { return node_->value; }

NumberList::Iterator &NumberList::Iterator::operator++() {
  node_ = node_->next;
  return *this;
}

// Compares the values at the two positions, not the positions themselves.
bool NumberList::Iterator::operator==(const Iterator &other) const {
  if (node_ == nullptr || other.node_ == nullptr) return node_ == other.node_;
  return node_->value == other.node_->value;
}

NumberList::Iterator NumberList::begin() { return Iterator{head_}; }
NumberList::Iterator NumberList::end() { return Iterator{nullptr}; }

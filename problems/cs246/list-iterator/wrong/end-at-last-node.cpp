#include "support.h"

NumberList::Iterator::Iterator(Node *node) : node_{node} {}

int &NumberList::Iterator::operator*() const { return node_->value; }

NumberList::Iterator &NumberList::Iterator::operator++() {
  node_ = node_->next;
  return *this;
}

bool NumberList::Iterator::operator==(const Iterator &other) const {
  return node_ == other.node_;
}

NumberList::Iterator NumberList::begin() { return Iterator{head_}; }

// Ends at the last node instead of one past it, so loops skip the last value.
NumberList::Iterator NumberList::end() { return Iterator{tail_}; }

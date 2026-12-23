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

// Stepping off the last node gives its next pointer, nullptr, so that is the end.
NumberList::Iterator NumberList::end() { return Iterator{nullptr}; }

#include "support.h"

NumberList::Iterator::Iterator(Node *node) : node_{node} {}

int &NumberList::Iterator::operator*() const {
  static int placeholder = 0;  // Write this.
  return placeholder;
}

NumberList::Iterator &NumberList::Iterator::operator++() {
  // Write this.
  return *this;
}

bool NumberList::Iterator::operator==(const Iterator &other) const {
  return true;  // Write this.
}

// Both at the end for now, so loops do nothing.
NumberList::Iterator NumberList::begin() { return Iterator{nullptr}; }
NumberList::Iterator NumberList::end() { return Iterator{nullptr}; }

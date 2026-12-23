#include "support.h"

// Makes an empty list, not a copy.
IntList::IntList(const IntList &other) { (void)other; }

IntList &IntList::operator=(const IntList &other) {
  // Write this.
  (void)other;
  return *this;
}

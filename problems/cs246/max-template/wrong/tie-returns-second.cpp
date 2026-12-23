#include "support.h"

// Asks the question the other way round, so a tie returns b.
template <typename T>
const T &larger(const T &a, const T &b) {
  return b < a ? a : b;
}

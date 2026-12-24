#include "support.h"

// Only a < b picks b, so a tie (neither is less) keeps a.
template <typename T>
const T &larger(const T &a, const T &b) {
  return a < b ? b : a;
}

#include "support.h"

// Returns the count before adding this call, so the first call returns 0.
int count_calls(void) {
  static int count = 0;
  return count++;
}

#include "support.h"

int count_calls(void) {
  // Static storage: initialised once, before the first call, and kept between calls.
  static int count = 0;
  count++;
  return count;
}

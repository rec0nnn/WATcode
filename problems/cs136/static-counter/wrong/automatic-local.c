#include "support.h"

// An ordinary local starts again at 0 on every call, so this always returns 1.
int count_calls(void) {
  int count = 0;
  count++;
  return count;
}

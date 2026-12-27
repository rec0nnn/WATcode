#include "support.h"

static int last_id = 0;

// Uses % to wrap, which hands out 0 after ID_LIMIT - 1 instead of reaching ID_LIMIT.
int next_id(void) {
  last_id = (last_id + 1) % ID_LIMIT;
  return last_id;
}

void reset_ids(void) {
  last_id = 0;
}

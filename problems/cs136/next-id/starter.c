#include "support.h"

int next_id(void) {
  // Hand out 1, 2, ..., ID_LIMIT, then start again.
  return 1;
}

void reset_ids(void) {
  // Start the numbering over.
}

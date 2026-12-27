#include "support.h"

static int last_id = 0;

// Wraps when the next id would reach the limit, so ID_LIMIT itself is never handed out.
int next_id(void) {
  last_id++;
  if (last_id >= ID_LIMIT) last_id = 1;
  return last_id;
}

void reset_ids(void) {
  last_id = 0;
}

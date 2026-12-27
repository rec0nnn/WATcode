#include "support.h"

static int last_id = 0;

int next_id(void) {
  if (last_id == ID_LIMIT) last_id = 0;
  last_id++;
  return last_id;
}

// Sets the counter to the first id rather than to "none handed out", so the next id is 2.
void reset_ids(void) {
  last_id = 1;
}

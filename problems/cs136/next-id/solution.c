#include "support.h"

// The last id handed out, or 0 if none since the start or the last reset. File-scope static:
// shared by both functions here, invisible to every other file.
static int last_id = 0;

int next_id(void) {
  if (last_id == ID_LIMIT) last_id = 0;
  last_id++;
  return last_id;
}

void reset_ids(void) {
  last_id = 0;
}

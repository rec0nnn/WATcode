#include "support.h"

// Seconds from midnight to t.
static int since_midnight(struct time t) {
  return t.hour * 3600 + t.minute * 60 + t.second;
}

int seconds_between(struct time a, struct time b) {
  int diff = since_midnight(b) - since_midnight(a);
  return diff < 0 ? -diff : diff;
}

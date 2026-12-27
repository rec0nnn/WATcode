#include "support.h"

static int since_midnight(struct time t) {
  return t.hour * 3600 + t.minute * 60 + t.second;
}

// Assumes a comes first, so a later a gives a negative answer.
int seconds_between(struct time a, struct time b) {
  return since_midnight(b) - since_midnight(a);
}

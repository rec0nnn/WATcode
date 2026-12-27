#include "support.h"

int seconds_between(struct time a, struct time b) {
  // Compare the two times.
  return b.second - a.second;
}

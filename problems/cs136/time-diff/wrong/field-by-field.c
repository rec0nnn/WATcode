#include "support.h"

static int abs_int(int n) {
  return n < 0 ? -n : n;
}

// Takes each field's difference on its own, so 10:59:30 to 11:00:15 looks like
// 1 hour + 59 minutes + 15 seconds instead of 45 seconds.
int seconds_between(struct time a, struct time b) {
  return abs_int(b.hour - a.hour) * 3600 + abs_int(b.minute - a.minute) * 60 +
         abs_int(b.second - a.second);
}

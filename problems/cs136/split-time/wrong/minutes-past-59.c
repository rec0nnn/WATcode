#include <stdbool.h>
#include <stddef.h>
#include "support.h"

// Forgets to take the hours out of the minutes.
bool split_seconds(int total, int *hours, int *minutes, int *seconds) {
  if (total < 0 || hours == NULL || minutes == NULL || seconds == NULL) return false;
  *hours = total / 3600;
  *minutes = total / 60;
  *seconds = total % 60;
  return true;
}

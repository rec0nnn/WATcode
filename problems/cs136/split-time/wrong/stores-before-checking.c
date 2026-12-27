#include <stdbool.h>
#include <stddef.h>
#include "support.h"

// Checks each pointer just before using it, so a later NULL leaves half an answer behind.
bool split_seconds(int total, int *hours, int *minutes, int *seconds) {
  if (total < 0) return false;
  if (hours == NULL) return false;
  *hours = total / 3600;
  if (minutes == NULL) return false;
  *minutes = total % 3600 / 60;
  if (seconds == NULL) return false;
  *seconds = total % 60;
  return true;
}

#include <stdbool.h>
#include "support.h"

bool glob_match(const char *pattern, const char *text) {
  // This is only right for patterns without a '*'.
  while (*pattern != '\0' && *text != '\0') {
    if (*pattern != '?' && *pattern != *text) return false;
    pattern++;
    text++;
  }
  return *pattern == *text;
}

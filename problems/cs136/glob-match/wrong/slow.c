#include <stdbool.h>
#include "support.h"

// Correct, but tries every length for every '*', which takes exponential time with many of them.
bool glob_match(const char *pattern, const char *text) {
  if (*pattern == '\0') return *text == '\0';
  if (*pattern == '*') {
    if (glob_match(pattern + 1, text)) return true;
    return *text != '\0' && glob_match(pattern, text + 1);
  }
  if (*text == '\0' || (*pattern != '?' && *pattern != *text)) return false;
  return glob_match(pattern + 1, text + 1);
}

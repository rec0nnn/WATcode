#include <stdbool.h>
#include "support.h"

// Ends a '*' at the first place where the next character fits, and never tries a later one.
bool glob_match(const char *pattern, const char *text) {
  while (*pattern != '\0') {
    if (*pattern == '*') {
      while (*pattern == '*') pattern++;
      if (*pattern == '\0') return true;
      while (*text != '\0' && *pattern != '?' && *text != *pattern) text++;
    }
    if (*text == '\0' || (*pattern != '?' && *pattern != *text)) return false;
    pattern++;
    text++;
  }
  return *text == '\0';
}

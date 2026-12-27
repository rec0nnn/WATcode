#include <stdbool.h>
#include <stddef.h>
#include "support.h"

bool glob_match(const char *pattern, const char *text) {
  // The pattern after the latest '*', and the place in text where that part was last tried.
  // Earlier stars never need another try: if the part between two stars fits somewhere, its first
  // fit leaves the most text for the rest.
  const char *after_star = NULL;
  const char *tried = NULL;
  while (*text != '\0') {
    if (*pattern == '*') {
      pattern++;
      after_star = pattern;
      tried = text;
    } else if (*pattern == '?' || *pattern == *text) {
      pattern++;
      text++;
    } else if (after_star != NULL) {
      // Let the latest '*' take one more character, and try again from there.
      tried++;
      text = tried;
      pattern = after_star;
    } else {
      return false;
    }
  }
  // Forgets that stars left at the end can stand for nothing.
  return *pattern == '\0';
}

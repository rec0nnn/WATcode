#include "support.h"

// Counts the terminator as a character.
int str_length(const char *s) {
  int len = 0;
  while (s[len] != '\0') len++;
  return len + 1;
}

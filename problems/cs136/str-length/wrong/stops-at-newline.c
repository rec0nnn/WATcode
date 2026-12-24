#include "support.h"

// Takes a newline for the end of the string.
int str_length(const char *s) {
  int len = 0;
  while (s[len] != '\0' && s[len] != '\n') len++;
  return len;
}

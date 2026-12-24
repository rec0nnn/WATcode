#include "support.h"

void trim(char *s) {
  int start = 0;
  while (s[start] == ' ') start++;
  // Copy the rest to the front, remembering where the last non-space ended up.
  int end = 0;
  int i = 0;
  while (s[start + i] != '\0') {
    s[i] = s[start + i];
    i++;
    if (s[i - 1] != ' ') end = i;
  }
  s[end] = '\0';
}

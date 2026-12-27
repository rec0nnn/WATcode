#include <string.h>
#include "support.h"

// Walks back over spaces without stopping at the start of the string.
void trim(char *s) {
  int last = (int)strlen(s) - 1;
  while (s[last] == ' ') last--;
  s[last + 1] = '\0';
  int start = 0;
  while (s[start] == ' ') start++;
  memmove(s, s + start, strlen(s + start) + 1);
}

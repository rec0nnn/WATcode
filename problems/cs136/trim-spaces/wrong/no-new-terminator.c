#include <string.h>
#include "support.h"

// Moves the characters forward but leaves the old end of the string behind them.
void trim(char *s) {
  int len = (int)strlen(s);
  while (len > 0 && s[len - 1] == ' ') {
    len--;
    s[len] = '\0';
  }
  int start = 0;
  while (s[start] == ' ') start++;
  for (int i = start; i < len; i++) s[i - start] = s[i];
}

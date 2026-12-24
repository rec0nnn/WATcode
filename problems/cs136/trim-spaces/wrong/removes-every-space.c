#include "support.h"

// Drops the spaces between words too.
void trim(char *s) {
  int kept = 0;
  for (int i = 0; s[i] != '\0'; i++) {
    if (s[i] != ' ') s[kept++] = s[i];
  }
  s[kept] = '\0';
}

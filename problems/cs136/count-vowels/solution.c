#include <ctype.h>
#include "support.h"

int count_vowels(const char *s) {
  int count = 0;
  for (int i = 0; s[i] != '\0'; i++) {
    // tolower needs an unsigned char value, or EOF.
    char c = (char)tolower((unsigned char)s[i]);
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
  }
  return count;
}

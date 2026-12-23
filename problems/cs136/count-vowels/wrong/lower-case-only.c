#include "support.h"

// Only checks lower-case vowels, so capitals are missed.
int count_vowels(const char *s) {
  int count = 0;
  for (int i = 0; s[i] != '\0'; i++) {
    char c = s[i];
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
  }
  return count;
}

#include <ctype.h>
#include <stdbool.h>
#include <string.h>
#include "support.h"

// Skips non-letters but compares letters as they are, so 'R' doesn't match 'r'.
bool is_palindrome(const char *s) {
  int i = 0;
  int j = (int)strlen(s) - 1;
  while (i < j) {
    if (!isalpha((unsigned char)s[i])) {
      i++;
    } else if (!isalpha((unsigned char)s[j])) {
      j--;
    } else {
      if (s[i] != s[j]) return false;
      i++;
      j--;
    }
  }
  return true;
}

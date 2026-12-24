#include <ctype.h>
#include <stdbool.h>
#include <string.h>
#include "support.h"

// Skips spaces but not punctuation or digits, so "Madam, I'm Adam" compares ',' with 'm'.
bool is_palindrome(const char *s) {
  int i = 0;
  int j = (int)strlen(s) - 1;
  while (i < j) {
    if (s[i] == ' ') {
      i++;
    } else if (s[j] == ' ') {
      j--;
    } else {
      if (tolower((unsigned char)s[i]) != tolower((unsigned char)s[j])) return false;
      i++;
      j--;
    }
  }
  return true;
}

#include <ctype.h>
#include <stdbool.h>
#include <string.h>
#include "support.h"

bool is_palindrome(const char *s) {
  int i = 0;
  int j = (int)strlen(s) - 1;
  while (i < j) {
    // isalpha and tolower need an unsigned char value, or EOF.
    if (!isalpha((unsigned char)s[i])) {
      i++;
    } else if (!isalpha((unsigned char)s[j])) {
      j--;
    } else {
      if (tolower((unsigned char)s[i]) != tolower((unsigned char)s[j])) return false;
      i++;
      j--;
    }
  }
  return true;
}

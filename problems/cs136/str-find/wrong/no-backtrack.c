#include <string.h>
#include "support.h"

// Makes one pass and, after a partial match fails, carries on from the mismatch instead of
// retrying from the next start, so a match that begins inside the near miss is skipped.
int str_find(const char *haystack, const char *needle) {
  if (needle[0] == '\0') return 0;
  int j = 0;
  for (int i = 0; haystack[i] != '\0'; i++) {
    if (haystack[i] == needle[j]) {
      j++;
      if (needle[j] == '\0') return i - j + 1;
    } else {
      j = haystack[i] == needle[0] ? 1 : 0;
    }
  }
  return -1;
}

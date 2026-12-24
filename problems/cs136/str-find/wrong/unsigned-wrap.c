#include <string.h>
#include "support.h"

// Loops to hlen - nlen without checking that the needle fits: when it is longer than the
// haystack, the size_t subtraction wraps to a huge number and the loop reads past the end.
int str_find(const char *haystack, const char *needle) {
  size_t hlen = strlen(haystack);
  size_t nlen = strlen(needle);
  for (size_t i = 0; i <= hlen - nlen; i++) {
    size_t j = 0;
    while (j < nlen && haystack[i + j] == needle[j]) j++;
    if (j == nlen) return (int)i;
  }
  return -1;
}

#include <string.h>
#include "support.h"

int str_find(const char *haystack, const char *needle) {
  size_t hlen = strlen(haystack);
  size_t nlen = strlen(needle);
  // Checked before the loop: hlen - nlen would wrap around as a size_t.
  if (nlen > hlen) return -1;
  // Try every start where the whole needle still fits, the last one included.
  for (size_t i = 0; i + nlen <= hlen; i++) {
    size_t j = 0;
    while (j < nlen && haystack[i + j] == needle[j]) j++;
    if (j == nlen) return (int)i;
  }
  return -1;
}

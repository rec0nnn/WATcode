#include <string.h>
#include "support.h"

// Stops one start too early (i + nlen < hlen), so a copy that ends at the very end of the
// haystack is never tried, and neither is the empty needle in the empty string.
int str_find(const char *haystack, const char *needle) {
  size_t hlen = strlen(haystack);
  size_t nlen = strlen(needle);
  if (nlen > hlen) return -1;
  for (size_t i = 0; i + nlen < hlen; i++) {
    size_t j = 0;
    while (j < nlen && haystack[i + j] == needle[j]) j++;
    if (j == nlen) return (int)i;
  }
  return -1;
}

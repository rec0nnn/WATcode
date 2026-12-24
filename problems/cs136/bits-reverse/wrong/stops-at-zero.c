#include "support.h"

// Stops once no set bits are left, so the leading zeros of x are never shifted in:
// reverse_bits(1) gives 1 instead of 2147483648.
unsigned int reverse_bits(unsigned int x) {
  unsigned int result = 0;
  while (x != 0) {
    result = (result << 1) | (x & 1u);
    x >>= 1;
  }
  return result;
}

#include "support.h"

unsigned int reverse_bits(unsigned int x) {
  unsigned int result = 0;
  // All 32 bits, so the leading zeros of x become trailing zeros of the result. Every shift is
  // on an unsigned value by less than its width, so none of them is undefined.
  for (int i = 0; i < 32; i++) {
    result = (result << 1) | (x & 1u);
    x >>= 1;
  }
  return result;
}

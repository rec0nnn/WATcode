#include "support.h"

// Mirrors bit i to bit 31 - i but stops one bit short, so the top bit of x is lost.
unsigned int reverse_bits(unsigned int x) {
  unsigned int result = 0;
  for (int i = 0; i < 31; i++) {
    if (x & (1u << i)) result |= 1u << (31 - i);
  }
  return result;
}

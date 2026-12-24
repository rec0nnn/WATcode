#include "support.h"

// Builds each mask from the int 1, so 1 << 31 shifts into the sign bit: undefined behaviour,
// and the sanitizer stops the program on the last step of every call.
unsigned int reverse_bits(unsigned int x) {
  unsigned int result = 0;
  for (int i = 0; i < 32; i++) {
    if (x & (1 << i)) result |= 1 << (31 - i);
  }
  return result;
}

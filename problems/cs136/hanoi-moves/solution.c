#include <stdio.h>
#include "support.h"

int hanoi(int n, char from, char to) {
  if (n == 0) return 0;
  // The three letters always add up to the same total, so the third peg is what is left.
  char spare = (char)('A' + 'B' + 'C' - from - to);
  // Disc n can only move when every smaller disc is out of the way, on the spare peg.
  int before = hanoi(n - 1, from, spare);
  printf("disc %d: %c -> %c\n", n, from, to);
  int after = hanoi(n - 1, spare, to);
  return before + 1 + after;
}

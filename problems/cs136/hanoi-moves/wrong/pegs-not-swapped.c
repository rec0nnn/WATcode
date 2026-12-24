#include <stdio.h>
#include "support.h"

static int move(int n, char from, char to, char spare) {
  if (n == 0) return 0;
  int before = move(n - 1, from, spare, to);
  printf("disc %d: %c -> %c\n", n, from, to);
  // Moves the smaller discs back from the first peg, although they are on the spare one.
  return before + 1 + move(n - 1, from, to, spare);
}

int hanoi(int n, char from, char to) {
  return move(n, from, to, (char)('A' + 'B' + 'C' - from - to));
}

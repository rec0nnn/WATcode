#include <stdio.h>
#include "support.h"

void number_lines(void) {
  // This copies the input to the output. Add the numbers, and leave out the blank lines.
  int c = getchar();
  while (c != EOF) {
    putchar(c);
    c = getchar();
  }
}

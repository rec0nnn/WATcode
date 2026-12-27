#include <stdio.h>
#include "support.h"

// Skips empty lines, but prints lines made of spaces and tabs.
void number_lines(void) {
  char line[1002];
  int number = 0;
  while (fgets(line, sizeof line, stdin) != NULL) {
    number++;
    if (line[0] == '\n') continue;
    printf("%d: %s", number, line);
  }
}

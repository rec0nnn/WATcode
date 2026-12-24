#include <stdbool.h>
#include <stdio.h>
#include "support.h"

#define MAX_LINE 1000

// Returns true if s holds nothing but spaces, tabs and its newline.
static bool is_blank(const char *s) {
  for (; *s != '\0'; s++) {
    if (*s != ' ' && *s != '\t' && *s != '\n') return false;
  }
  return true;
}

void number_lines(void) {
  char line[MAX_LINE + 2];  // room for the newline and the terminator
  int number = 0;
  while (fgets(line, sizeof line, stdin) != NULL) {
    number++;
    if (is_blank(line)) continue;
    printf("%d: %s", number, line);
  }
}

#include <stdbool.h>
#include <stdio.h>
#include "support.h"

static bool is_blank(const char *s) {
  for (; *s != '\0'; s++) {
    if (*s != ' ' && *s != '\t' && *s != '\n') return false;
  }
  return true;
}

// Numbers only the lines it prints.
void number_lines(void) {
  char line[1002];
  int number = 0;
  while (fgets(line, sizeof line, stdin) != NULL) {
    if (is_blank(line)) continue;
    number++;
    printf("%d: %s", number, line);
  }
}

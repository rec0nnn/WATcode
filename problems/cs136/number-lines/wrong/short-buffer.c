#include <stdbool.h>
#include <stdio.h>
#include "support.h"

static bool is_blank(const char *s) {
  for (; *s != '\0'; s++) {
    if (*s != ' ' && *s != '\t' && *s != '\n') return false;
  }
  return true;
}

// Reads at most 99 characters at a time, so a long line counts as several.
void number_lines(void) {
  char line[100];
  int number = 0;
  while (fgets(line, sizeof line, stdin) != NULL) {
    number++;
    if (is_blank(line)) continue;
    printf("%d: %s", number, line);
  }
}

#include <stdio.h>
#include "support.h"

void calculate_lines(void) {
  char line[1002];
  while (fgets(line, sizeof line, stdin) != NULL) {
    // This is only right when the line is a single number.
    int value = 0;
    if (sscanf(line, "%d", &value) == 1) {
      printf("%d\n", value);
    } else {
      printf("error\n");
    }
  }
}

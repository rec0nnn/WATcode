#include <stdio.h>
#include "support.h"

// Starts counting rows at 0, so the first row is empty and the longest one is missing.
void print_triangle(int n) {
  for (int row = 0; row < n; row++) {
    for (int i = 0; i < row; i++) printf("*");
    printf("\n");
  }
}

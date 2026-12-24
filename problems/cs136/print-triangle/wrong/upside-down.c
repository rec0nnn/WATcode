#include <stdio.h>
#include "support.h"

// Prints the longest row first.
void print_triangle(int n) {
  for (int row = n; row >= 1; row--) {
    for (int i = 0; i < row; i++) printf("*");
    printf("\n");
  }
}

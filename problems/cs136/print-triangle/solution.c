#include <stdio.h>
#include "support.h"

void print_triangle(int n) {
  for (int row = 1; row <= n; row++) {
    for (int i = 0; i < row; i++) printf("*");
    printf("\n");
  }
}

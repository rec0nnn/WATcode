#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include "support.h"

// Takes the first number it pops as the left operand, which matters for - and /.
static bool evaluate(int *value) {
  int stack[1000];
  int size = 0;
  char item[16];
  while (scanf("%15s", item) == 1) {
    bool is_operator = item[1] == '\0' && (item[0] < '0' || item[0] > '9');
    if (!is_operator) {
      stack[size++] = atoi(item);
      continue;
    }
    if (size < 2) return false;
    int left = stack[--size];
    int right = stack[--size];
    int result = 0;
    if (item[0] == '+') {
      result = left + right;
    } else if (item[0] == '-') {
      result = left - right;
    } else if (item[0] == '*') {
      result = left * right;
    } else {
      if (right == 0) return false;
      result = left / right;
    }
    stack[size++] = result;
  }
  if (size != 1) return false;
  *value = stack[0];
  return true;
}

void calculate(void) {
  int value = 0;
  if (evaluate(&value)) {
    printf("%d\n", value);
  } else {
    printf("error\n");
  }
}

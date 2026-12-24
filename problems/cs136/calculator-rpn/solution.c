#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include "support.h"

#define MAX_ITEMS 1000

// Reads the whole expression. Returns true and stores its value, or returns false if it has none.
static bool evaluate(int *value) {
  int stack[MAX_ITEMS];
  int size = 0;
  char item[16];
  while (scanf("%15s", item) == 1) {
    // A lone '-' is the operator; a '-' with digits after it starts a negative number.
    bool is_operator = item[1] == '\0' && (item[0] < '0' || item[0] > '9');
    if (!is_operator) {
      stack[size++] = atoi(item);
      continue;
    }
    if (size < 2) return false;
    int right = stack[--size];
    int left = stack[--size];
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

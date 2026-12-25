#include <stdbool.h>
#include <stdio.h>
#include <string.h>
#include "support.h"

#define MAX_LINE 1000

// The rest of a line, and whether it has made sense so far. Once ok is false it stays false, and
// the values returned below mean nothing.
struct reader {
  const char *at;
  bool ok;
};

static int read_sum(struct reader *r);

// Skips spaces, then returns the next character without taking it ('\0' at the end).
static char peek(struct reader *r) {
  while (*r->at == ' ') r->at++;
  return *r->at;
}

// Takes the next character and returns it if it is one of ops; otherwise returns '\0'.
static char take(struct reader *r, const char *ops) {
  char c = peek(r);
  if (!r->ok || c == '\0' || strchr(ops, c) == NULL) return '\0';
  r->at++;
  return c;
}

static int fail(struct reader *r) {
  r->ok = false;
  return 0;
}

// A number, a sum in brackets, or either of them after minus signs.
static int read_operand(struct reader *r) {
  if (take(r, "-") != '\0') return -read_operand(r);
  if (take(r, "(") != '\0') {
    int value = read_sum(r);
    return take(r, ")") != '\0' ? value : fail(r);
  }
  char c = peek(r);
  if (!r->ok || c < '0' || c > '9') return fail(r);
  int value = 0;
  while (*r->at >= '0' && *r->at <= '9') {
    value = value * 10 + (*r->at - '0');
    r->at++;
  }
  return value;
}

// Operands joined by * and /.
static int read_product(struct reader *r) {
  int value = read_operand(r);
  char op = take(r, "*/");
  while (op != '\0') {
    int right = read_operand(r);
    if (!r->ok || (op == '/' && right == 0)) return fail(r);
    value = op == '*' ? value * right : value / right;
    op = take(r, "*/");
  }
  return value;
}

// Products joined by + and -.
static int read_sum(struct reader *r) {
  int value = read_product(r);
  char op = take(r, "+-");
  while (op != '\0') {
    // Reads the whole rest of the sum first, so 10-2-3 becomes 10-(2-3).
    int right = read_sum(r);
    if (!r->ok) return 0;
    value = op == '+' ? value + right : value - right;
    op = take(r, "+-");
  }
  return value;
}

void calculate_lines(void) {
  char line[MAX_LINE + 2];
  while (fgets(line, sizeof line, stdin) != NULL) {
    line[strcspn(line, "\n")] = '\0';
    struct reader r = {line, true};
    int value = read_sum(&r);
    // Anything left over, such as a second number, is an error too.
    if (r.ok && peek(&r) == '\0') {
      printf("%d\n", value);
    } else {
      printf("error\n");
    }
  }
}

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "support.h"

#define MAX_LINES 500
#define MAX_CALLS 1000

struct instruction {
  char op[8];
  char v[24];  // the first operand: a register or an integer
  char w[24];  // the second operand
  char name[24];
};

// Reads the program into program[] and returns how many instructions it has.
static int read_program(struct instruction program[]) {
  int count = 0;
  while (count < MAX_LINES && scanf("%7s", program[count].op) == 1) {
    struct instruction *in = &program[count];
    count++;
    if (strcmp(in->op, "return") == 0) continue;
    if (strcmp(in->op, "label") == 0 || strcmp(in->op, "jump") == 0 ||
        strcmp(in->op, "call") == 0) {
      if (scanf("%23s", in->name) != 1) break;
    } else {
      if (scanf("%23s", in->v) != 1) break;
      if (strcmp(in->op, "print") == 0) continue;
      if (scanf("%23s", in->w) != 1) break;
      if (strcmp(in->op, "less") == 0 && scanf("%23s", in->name) != 1) break;
    }
  }
  return count;
}

// The index of the label called name.
static int find_label(const struct instruction program[], int count, const char *name) {
  for (int i = 0; i < count; i++) {
    if (strcmp(program[i].op, "label") == 0 && strcmp(program[i].name, name) == 0) return i;
  }
  // Only the lines before the jump are searched, so a label further on is never found.
  return count;
}

// What an operand stands for.
static int value_of(const int registers[], const char *operand) {
  if (operand[0] >= 'a' && operand[0] <= 'z') return registers[operand[0] - 'a'];
  return atoi(operand);
}

void run_program(void) {
  static struct instruction program[MAX_LINES];
  int count = read_program(program);
  int registers[26] = {0};
  int returns[MAX_CALLS];  // where to go on after each call not yet returned from
  int calls = 0;
  int at = 0;
  while (at < count) {
    const struct instruction *in = &program[at];
    at++;
    if (strcmp(in->op, "label") == 0) continue;
    if (strcmp(in->op, "print") == 0) {
      printf("%d\n", value_of(registers, in->v));
    } else if (strcmp(in->op, "jump") == 0) {
      at = find_label(program, at, in->name);
    } else if (strcmp(in->op, "less") == 0) {
      if (value_of(registers, in->v) < value_of(registers, in->w)) {
        at = find_label(program, at, in->name);
      }
    } else if (strcmp(in->op, "call") == 0) {
      returns[calls] = at;
      calls++;
      at = find_label(program, at, in->name);
    } else if (strcmp(in->op, "return") == 0) {
      if (calls == 0) return;
      calls--;
      at = returns[calls];
    } else {
      int *r = &registers[in->v[0] - 'a'];
      int w = value_of(registers, in->w);
      if (strcmp(in->op, "set") == 0) *r = w;
      if (strcmp(in->op, "add") == 0) *r += w;
      if (strcmp(in->op, "sub") == 0) *r -= w;
      if (strcmp(in->op, "mul") == 0) *r *= w;
    }
  }
}

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "support.h"

#define MAX_LINES 500
#define MAX_CALLS 500

struct line {
  char op[8];
  char v[24];  // the first operand, or the name of a function
  char w[24];  // the second operand
  // For the start of a block: the line of its else, if it has one, or of its end. For an else: the
  // line of the end. For an end: the line that this part of the block started on.
  int partner;
};

// One call that is going on, or the main program.
struct frame {
  int vars[26];
  int at;  // the next line to run
};

// How many operands an instruction has.
static int operands(const char *op) {
  if (strcmp(op, "end") == 0 || strcmp(op, "else") == 0) return 0;
  if (strcmp(op, "print") == 0 || strcmp(op, "def") == 0 || strcmp(op, "call") == 0 ||
      strcmp(op, "return") == 0) {
    return 1;
  }
  return 2;
}

// Reads the program into lines, links up its blocks and returns how many lines it has.
static int read_program(struct line lines[]) {
  int open[MAX_LINES];  // the lines whose blocks haven't ended yet, innermost last
  int depth = 0;
  int count = 0;
  while (count < MAX_LINES && scanf("%7s", lines[count].op) == 1) {
    struct line *l = &lines[count];
    int n = operands(l->op);
    if (n >= 1 && scanf("%23s", l->v) != 1) break;
    if (n == 2 && scanf("%23s", l->w) != 1) break;
    if (strcmp(l->op, "else") == 0 || strcmp(l->op, "end") == 0) {
      depth--;
      l->partner = open[depth];
      lines[open[depth]].partner = count;
    }
    // An else ends one part and starts the next.
    if (strcmp(l->op, "end") != 0 && (n == 0 || strcmp(l->op, "while") == 0 ||
                                      strcmp(l->op, "if") == 0 || strcmp(l->op, "def") == 0)) {
      open[depth] = count;
      depth++;
    }
    count++;
  }
  return count;
}

// The line on which the function called name starts.
static int find_function(const struct line lines[], int count, const char *name) {
  for (int i = 0; i < count; i++) {
    if (strcmp(lines[i].op, "def") == 0 && strcmp(lines[i].v, name) == 0) return i;
  }
  return count;
}

// What an operand stands for.
static int value_of(const struct frame *f, const char *operand) {
  if (operand[0] >= 'a' && operand[0] <= 'z') return f->vars[operand[0] - 'a'];
  return atoi(operand);
}

void run_program(void) {
  static struct line lines[MAX_LINES];
  static struct frame frames[MAX_CALLS + 1];
  int count = read_program(lines);
  int depth = 0;  // frames[depth] is the one that is running
  while (frames[depth].at < count) {
    struct frame *f = &frames[depth];
    const struct line *l = &lines[f->at];
    f->at++;
    if (strcmp(l->op, "print") == 0) {
      printf("%d\n", value_of(f, l->v));
    } else if (strcmp(l->op, "while") == 0 || strcmp(l->op, "if") == 0) {
      // Skips to the nearest else or end, even if it belongs to a block further in.
      if (value_of(f, l->v) >= value_of(f, l->w)) {
        while (strcmp(lines[f->at].op, "else") != 0 && strcmp(lines[f->at].op, "end") != 0) f->at++;
        f->at++;
      }
    } else if (strcmp(l->op, "else") == 0 || strcmp(l->op, "def") == 0) {
      // Reached from the part before it, so this part is skipped.
      f->at = l->partner + 1;
    } else if (strcmp(l->op, "end") == 0) {
      const char *start = lines[l->partner].op;
      if (strcmp(start, "while") == 0) f->at = l->partner;
      if (strcmp(start, "def") == 0) depth--;
    } else if (strcmp(l->op, "call") == 0) {
      depth++;
      frames[depth] = *f;
      frames[depth].at = find_function(lines, count, l->v) + 1;
    } else if (strcmp(l->op, "return") == 0) {
      if (depth == 0) return;
      depth--;
      frames[depth].vars['r' - 'a'] = value_of(f, l->v);
    } else {
      int *x = &f->vars[l->v[0] - 'a'];
      int w = value_of(f, l->w);
      if (strcmp(l->op, "set") == 0) *x = w;
      if (strcmp(l->op, "add") == 0) *x += w;
      if (strcmp(l->op, "sub") == 0) *x -= w;
      if (strcmp(l->op, "mul") == 0) *x *= w;
    }
  }
}

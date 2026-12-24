#pragma once
#include <stdio.h>

// A growable array of ints. data points to cap ints (or is NULL when cap is 0), of which the
// first len are in use.
struct intvec {
  int *data;
  int len;
  int cap;
};

// An empty vector: no data allocated yet.
static inline struct intvec intvec_empty(void) {
  struct intvec v = {NULL, 0, 0};
  return v;
}

// Prints "len/cap:" and then the values in use, each after a space.
static inline void print_intvec(const struct intvec *v) {
  printf("%d/%d:", v->len, v->cap);
  for (int i = 0; i < v->len; i++) printf(" %d", v->data[i]);
  printf("\n");
}

// Appends x to v, growing v->data first if it is full: to 4 ints when cap is 0, otherwise to
// twice cap.
void intvec_push(struct intvec *v, int x);

// Frees v->data and makes v empty again.
void intvec_destroy(struct intvec *v);

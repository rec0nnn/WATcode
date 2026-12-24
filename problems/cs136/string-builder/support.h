#pragma once
#include <stdio.h>

// Text that grows. data points to room for cap characters (or is NULL when cap is 0), and the
// first len of them are the text. cap is at least len + 1 whenever len > 0.
struct builder {
  char *data;
  int len;
  int cap;
};

// A builder with no text and nothing allocated.
static inline struct builder builder_empty(void) {
  struct builder b = {NULL, 0, 0};
  return b;
}

// Prints "len/cap [text]" and a newline.
static inline void print_builder(const struct builder *b) {
  printf("%d/%d [%.*s]\n", b->len, b->cap, b->len, b->data == NULL ? "" : b->data);
}

// Adds the characters of s to the end of the text.
// requires: s does not point into b->data
void builder_add(struct builder *b, const char *s);

// Adds n in decimal to the end of the text.
void builder_add_int(struct builder *b, int n);

// Returns the text as a malloc'd string and makes b empty. The caller frees the string.
char *builder_finish(struct builder *b);

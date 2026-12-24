#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "support.h"

void builder_add(struct builder *b, const char *s) {
  int extra = (int)strlen(s);
  if (extra == 0) return;
  int need = b->len + extra + 1;
  if (need > b->cap) {
    int cap = b->cap == 0 ? 8 : b->cap;
    while (cap < need) cap *= 2;
    char *data = realloc(b->data, (size_t)cap);
    if (data == NULL) abort();
    b->data = data;
    b->cap = cap;
  }
  // Copies the terminator too, so data is a string after every addition.
  memcpy(b->data + b->len, s, (size_t)extra + 1);
  b->len += extra;
}

void builder_add_int(struct builder *b, int n) {
  char digits[16];  // the longest int, -2147483648, needs 12 with its terminator
  snprintf(digits, sizeof digits, "%d", n);
  builder_add(b, digits);
}

char *builder_finish(struct builder *b) {
  char *text = b->data;
  if (text == NULL) {
    text = malloc(1);
    if (text == NULL) abort();
    text[0] = '\0';
  }
  *b = builder_empty();
  return text;
}

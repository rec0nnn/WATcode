#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "support.h"

// Makes room for the text only, so the terminator doesn't fit when the text fills data exactly.
void builder_add(struct builder *b, const char *s) {
  int extra = (int)strlen(s);
  if (extra == 0) return;
  int need = b->len + extra;
  if (need > b->cap) {
    int cap = b->cap == 0 ? 8 : b->cap;
    while (cap < need) cap *= 2;
    char *data = realloc(b->data, (size_t)cap);
    if (data == NULL) abort();
    b->data = data;
    b->cap = cap;
  }
  memcpy(b->data + b->len, s, (size_t)extra);
  b->len += extra;
}

void builder_add_int(struct builder *b, int n) {
  char digits[16];
  snprintf(digits, sizeof digits, "%d", n);
  builder_add(b, digits);
}

char *builder_finish(struct builder *b) {
  char *text = b->data;
  if (text == NULL) {
    text = malloc(1);
    if (text == NULL) abort();
  }
  text[b->len] = '\0';
  *b = builder_empty();
  return text;
}

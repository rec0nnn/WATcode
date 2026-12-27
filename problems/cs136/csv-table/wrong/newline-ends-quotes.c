#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

static bool ends_field(char c) {
  return c == ',' || c == '\n' || c == '\0';
}

// Reads the field that starts at s and returns the length of its text, or -1 if it is malformed.
// Stores the place of the character that ends the field in *end. If out isn't NULL, the text is
// copied there, without a terminator.
static int read_field(const char *s, char *out, const char **end) {
  int len = 0;
  if (*s == '"') {
    s++;
    // Stop at a quote that isn't the first of a pair.
    while (*s != '"' || s[1] == '"') {
      // Splits the text into lines first, so a quoted field can't go on to the next one.
      if (*s == '\0' || *s == '\n') return -1;
      if (*s == '"') s++;
      if (out != NULL) out[len] = *s;
      len++;
      s++;
    }
    s++;
    if (!ends_field(*s)) return -1;
  } else {
    while (!ends_field(*s)) {
      if (out != NULL) out[len] = *s;
      len++;
      s++;
    }
  }
  *end = s;
  return len;
}

// An array of count elements of size bytes is full when count is 0 or a power of two. Returns it
// with room for at least one more, by doubling it if it is full.
static void *make_room(void *array, int count, size_t size) {
  if ((count & (count - 1)) != 0) return array;
  void *bigger = realloc(array, (count == 0 ? 1 : 2 * (size_t)count) * size);
  if (bigger == NULL) abort();
  return bigger;
}

struct table *csv_parse(const char *text) {
  struct table *t = malloc(sizeof *t);
  if (t == NULL) abort();
  t->rows = NULL;
  t->count = 0;
  const char *at = text;
  bool new_row = true;
  // Between fields, the table is always complete enough for csv_free, so there is a single way out
  // when the text turns out to be malformed.
  while (!new_row || *at != '\0') {
    // Read the field twice: first to measure it, then to copy it.
    const char *end = NULL;
    int len = read_field(at, NULL, &end);
    if (len < 0) {
      csv_free(t);
      return NULL;
    }
    if (new_row) {
      t->rows = make_room(t->rows, t->count, sizeof *t->rows);
      t->rows[t->count] = (struct row){NULL, 0};
      t->count++;
    }
    struct row *r = &t->rows[t->count - 1];
    r->fields = make_room(r->fields, r->count, sizeof *r->fields);
    char *copy = malloc((size_t)len + 1);
    if (copy == NULL) abort();
    read_field(at, copy, &end);
    copy[len] = '\0';
    r->fields[r->count] = copy;
    r->count++;
    if (*end == '\0') break;
    new_row = *end == '\n';
    at = end + 1;
  }
  return t;
}

void csv_free(struct table *t) {
  if (t == NULL) return;
  for (int i = 0; i < t->count; i++) {
    for (int j = 0; j < t->rows[i].count; j++) free(t->rows[i].fields[j]);
    free(t->rows[i].fields);
  }
  free(t->rows);
  free(t);
}

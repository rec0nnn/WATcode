#include <stdlib.h>
#include "support.h"

// Reads the field that starts at s and returns the length of its text, or -1 if it is malformed.
// Stores where the field ends (at a comma or the terminator) in *end. If out isn't NULL, the text
// is copied there, without a terminator.
static int read_field(const char *s, char *out, const char **end) {
  int len = 0;
  if (*s == '"') {
    s++;
    // Stop at a quote that isn't the first of a pair.
    while (*s != '"' || s[1] == '"') {
      if (*s == '\0') return -1;
      if (*s == '"') s++;
      if (out != NULL) out[len] = *s;
      len++;
      s++;
    }
    s++;
    if (*s != ',' && *s != '\0') return -1;
  } else {
    while (*s != ',' && *s != '\0') {
      if (out != NULL) out[len] = *s;
      len++;
      s++;
    }
  }
  *end = s;
  return len;
}

char **csv_split(const char *line, int *count) {
  char **fields = NULL;
  int used = 0;
  int cap = 0;
  const char *at = line;
  while (1) {
    // Read every field twice: first to measure it, then to copy it.
    const char *end = NULL;
    int len = read_field(at, NULL, &end);
    if (len < 0) {
      for (int i = 0; i < used; i++) free(fields[i]);
      free(fields);
      *count = 0;
      return NULL;
    }
    if (used == cap) {
      cap = cap == 0 ? 4 : 2 * cap;
      fields = realloc(fields, (size_t)cap * sizeof *fields);
      if (fields == NULL) abort();
    }
    char *text = malloc((size_t)len + 1);
    if (text == NULL) abort();
    read_field(at, text, &end);
    text[len] = '\0';
    fields[used] = text;
    used++;
    // Takes a comma at the end of the line for the end of the last field.
    if (*end == '\0' || end[1] == '\0') break;
    at = end + 1;
  }
  *count = used;
  return fields;
}

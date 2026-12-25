#pragma once
#include <stdio.h>

struct row {
  char **fields;  // count strings
  int count;
};

struct table {
  struct row *rows;  // count rows
  int count;
};

// Prints each row on a line, as its number of fields and each field in brackets. Prints "no rows"
// for a table without rows, and "malformed" for NULL.
static inline void print_table(const struct table *t) {
  if (t == NULL) {
    printf("malformed\n");
    return;
  }
  if (t->count == 0) printf("no rows\n");
  for (int i = 0; i < t->count; i++) {
    printf("%d:", t->rows[i].count);
    for (int j = 0; j < t->rows[i].count; j++) printf(" [%s]", t->rows[i].fields[j]);
    printf("\n");
  }
}

// Returns a new table with the rows and fields of text, or NULL if text is malformed. Everything in
// it is allocated with malloc. The caller must free it with csv_free.
struct table *csv_parse(const char *text);

// Frees t and everything in it. Does nothing if t is NULL.
void csv_free(struct table *t);

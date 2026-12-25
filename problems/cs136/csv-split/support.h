#pragma once
#include <stdio.h>
#include <stdlib.h>

// Prints the number of fields and each field in brackets, then a newline. Prints "malformed" if
// fields is NULL.
static inline void print_fields(char **fields, int count) {
  if (fields == NULL) {
    printf("malformed %d\n", count);
    return;
  }
  printf("%d:", count);
  for (int i = 0; i < count; i++) printf(" [%s]", fields[i]);
  printf("\n");
}

// Frees what csv_split returned.
static inline void free_fields(char **fields, int count) {
  for (int i = 0; i < count; i++) free(fields[i]);
  free(fields);
}

// Returns a malloc'd array of the fields of line, each a malloc'd string, and stores how many there
// are in *count. Returns NULL and sets *count to 0 if line is malformed.
char **csv_split(const char *line, int *count);

#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

struct dict {
  // Add what you need to find a key without looking at all the others.
  int size;
};

struct dict *dict_create(unsigned (*hash)(const char *key),
                         bool (*same)(const char *a, const char *b)) {
  (void)hash;
  (void)same;
  struct dict *d = malloc(sizeof *d);
  if (d == NULL) abort();
  d->size = 0;
  return d;
}

void dict_destroy(struct dict *d) {
  free(d);
}

int dict_size(const struct dict *d) {
  return d->size;
}

void dict_set(struct dict *d, const char *key, int value) {
  (void)d;
  (void)key;
  (void)value;
}

bool dict_get(const struct dict *d, const char *key, int *value) {
  (void)d;
  (void)key;
  (void)value;
  return false;
}

bool dict_remove(struct dict *d, const char *key) {
  (void)d;
  (void)key;
  return false;
}

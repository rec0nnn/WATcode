#include <stdbool.h>
#include <stdlib.h>
#include <string.h>
#include "support.h"

#define FIRST_BUCKETS 16

struct entry {
  char *key;  // owned by the entry
  int value;
  struct entry *next;
};

// A key is always in the chain that starts at buckets[hash(key) % len].
struct dict {
  unsigned (*hash)(const char *key);
  bool (*same)(const char *a, const char *b);
  struct entry **buckets;
  int len;
  int size;
};

static struct entry **new_buckets(int len) {
  struct entry **buckets = malloc((size_t)len * sizeof *buckets);
  if (buckets == NULL) abort();
  for (int i = 0; i < len; i++) buckets[i] = NULL;
  return buckets;
}

// The link that points at the entry for key, or the NULL link at the end of the chain where it
// would be. Working with links makes the first entry of a chain no special case.
static struct entry **find(const struct dict *d, const char *key) {
  struct entry **link = &d->buckets[d->hash(key) % (unsigned)d->len];
  while (*link != NULL && !d->same((*link)->key, key)) link = &(*link)->next;
  return link;
}

// Doubles the number of buckets and moves every entry to its new chain.
static void grow(struct dict *d) {
  int len = 2 * d->len;
  struct entry **buckets = new_buckets(len);
  for (int i = 0; i < d->len; i++) {
    struct entry *e = d->buckets[i];
    while (e != NULL) {
      struct entry *next = e->next;
      struct entry **first = &buckets[d->hash(e->key) % (unsigned)len];
      e->next = *first;
      *first = e;
      e = next;
    }
  }
  free(d->buckets);
  d->buckets = buckets;
  d->len = len;
}

struct dict *dict_create(unsigned (*hash)(const char *key),
                         bool (*same)(const char *a, const char *b)) {
  struct dict *d = malloc(sizeof *d);
  if (d == NULL) abort();
  d->hash = hash;
  d->same = same;
  d->buckets = new_buckets(FIRST_BUCKETS);
  d->len = FIRST_BUCKETS;
  d->size = 0;
  return d;
}

void dict_destroy(struct dict *d) {
  for (int i = 0; i < d->len; i++) {
    struct entry *e = d->buckets[i];
    while (e != NULL) {
      struct entry *next = e->next;
      free(e->key);
      free(e);
      e = next;
    }
  }
  free(d->buckets);
  free(d);
}

int dict_size(const struct dict *d) {
  return d->size;
}

void dict_set(struct dict *d, const char *key, int value) {
  struct entry *e = *find(d, key);
  if (e != NULL) {
    e->value = value;
    return;
  }
  // At most one entry per bucket on average, so chains stay short.
  if (d->size == d->len) grow(d);
  e = malloc(sizeof *e);
  if (e == NULL) abort();
  e->key = malloc(strlen(key) + 1);
  if (e->key == NULL) abort();
  strcpy(e->key, key);
  e->value = value;
  // The key isn't in its chain, so it can go in front without looking at the rest.
  struct entry **first = &d->buckets[d->hash(key) % (unsigned)d->len];
  e->next = *first;
  *first = e;
  d->size++;
}

bool dict_get(const struct dict *d, const char *key, int *value) {
  const struct entry *e = *find(d, key);
  if (e == NULL) return false;
  *value = e->value;
  return true;
}

bool dict_remove(struct dict *d, const char *key) {
  struct entry **link = find(d, key);
  struct entry *e = *link;
  if (e == NULL) return false;
  // Loses every entry that came after this one in its chain.
  *link = NULL;
  free(e->key);
  free(e);
  d->size--;
  return true;
}
